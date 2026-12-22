import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  authHeader,
  createCatalog,
  createTestContext,
  createUserWithRole,
  type TestCatalog,
  type TestContext,
  type TestUser,
} from '../helpers/test-app.js';

async function createSale(
  context: TestContext,
  user: TestUser,
  catalog: TestCatalog,
  { cantidad = 2, direccion = 'Calle 35 # 466' } = {},
) {
  return request(context.app)
    .post('/api/ventas')
    .set(authHeader(user))
    .send({
      direccion_envio: direccion,
      carrito: [
        {
          id_producto: catalog.productoId,
          cantidad,
          precio: 0.01,
          nombre: 'Precio manipulado por cliente',
        },
      ],
    });
}

describe('ventas, envíos, pagos e historial', () => {
  it('registra una venta transaccional con precio del servidor y descuenta stock', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const cliente = await createUserWithRole(context, 'Cliente');
    const catalog = await createCatalog(context, admin);

    const sale = await createSale(context, cliente, catalog, { cantidad: 2 });

    expect(sale.status).toBe(201);
    expect(sale.body).toMatchObject({
      exito: true,
      id_pedido: expect.any(Number),
      total: 21,
    });

    const order = await context.pool.query(
      'SELECT id_usuario, estado_pedido, total FROM pedidos WHERE id_pedido = $1',
      [sale.body.id_pedido],
    );
    expect(order.rows[0]).toMatchObject({
      id_usuario: cliente.usuario.id_usuario,
      estado_pedido: 'Pendiente',
    });
    expect(Number(order.rows[0].total)).toBe(21);

    const detail = await context.pool.query(
      'SELECT id_producto, cantidad, precio_unitario, subtotal FROM detalles_pedido WHERE id_pedido = $1',
      [sale.body.id_pedido],
    );
    expect(detail.rows).toHaveLength(1);
    expect(detail.rows[0]).toMatchObject({
      id_producto: catalog.productoId,
      cantidad: 2,
    });
    expect(Number(detail.rows[0].precio_unitario)).toBe(10.5);
    expect(Number(detail.rows[0].subtotal)).toBe(21);

    const product = await context.pool.query(
      'SELECT cantidad_stock FROM productos WHERE id_producto = $1',
      [catalog.productoId],
    );
    expect(product.rows[0].cantidad_stock).toBe(3);

    const shipment = await context.pool.query(
      'SELECT id_envio, direccion_envio, estado_envio FROM envios WHERE id_pedido = $1',
      [sale.body.id_pedido],
    );
    expect(shipment.rows[0]).toMatchObject({
      direccion_envio: 'Calle 35 # 466',
      estado_envio: 'Pendiente',
    });
  });

  it('revierte toda la venta si un producto no existe o no hay stock suficiente', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const cliente = await createUserWithRole(context, 'Cliente');
    const catalog = await createCatalog(context, admin);

    const tooMuch = await createSale(context, cliente, catalog, { cantidad: 6 });
    expect(tooMuch.status).toBe(409);
    expect(tooMuch.body.exito).toBe(false);

    const noOrders = await context.pool.query('SELECT COUNT(*)::int AS total FROM pedidos');
    const stock = await context.pool.query(
      'SELECT cantidad_stock FROM productos WHERE id_producto = $1',
      [catalog.productoId],
    );
    expect(noOrders.rows[0].total).toBe(0);
    expect(stock.rows[0].cantidad_stock).toBe(5);

    const missingProduct = await request(context.app)
      .post('/api/ventas')
      .set(authHeader(cliente))
      .send({
        direccion_envio: 'Calle 35 # 466',
        carrito: [{ id_producto: 99999, cantidad: 1 }],
      });
    expect(missingProduct.status).toBe(404);
  });

  it('valida la venta y exige autenticación', async () => {
    const context = await createTestContext();

    const anonymous = await request(context.app)
      .post('/api/ventas')
      .send({
        direccion_envio: 'Calle 35 # 466',
        carrito: [{ id_producto: 1, cantidad: 1 }],
      });
    expect(anonymous.status).toBe(401);

    const cliente = await createUserWithRole(context, 'Cliente');
    const emptyCart = await request(context.app)
      .post('/api/ventas')
      .set(authHeader(cliente))
      .send({ direccion_envio: 'Calle 35 # 466', carrito: [] });
    expect(emptyCart.status).toBe(400);

    const badQuantity = await request(context.app)
      .post('/api/ventas')
      .set(authHeader(cliente))
      .send({ direccion_envio: 'Calle 35 # 466', carrito: [{ id_producto: 1, cantidad: 0 }] });
    expect(badQuantity.status).toBe(400);

    const duplicateItems = await request(context.app)
      .post('/api/ventas')
      .set(authHeader(cliente))
      .send({
        direccion_envio: 'Calle 35 # 466',
        carrito: [
          { id_producto: 1, cantidad: 1 },
          { id_producto: 1, cantidad: 1 },
        ],
      });
    expect(duplicateItems.status).toBe(400);
  });

  it('devuelve historial según el rol y protege el último pedido de otro usuario', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const cliente = await createUserWithRole(context, 'Cliente');
    const otroCliente = await createUserWithRole(context, 'Cliente');
    const catalog = await createCatalog(context, admin);

    const first = await createSale(context, cliente, catalog, { cantidad: 1 });
    const second = await createSale(context, otroCliente, catalog, { cantidad: 1 });

    const ownHistory = await request(context.app).get('/api/historial').set(authHeader(cliente));
    expect(ownHistory.status).toBe(200);
    expect(ownHistory.body.map((item: { id_pedido: number }) => item.id_pedido)).toEqual([
      first.body.id_pedido,
    ]);
    expect(ownHistory.body[0]).toMatchObject({
      estado_pedido: 'Pendiente',
      estado_envio: 'Pendiente',
      direccion_envio: 'Calle 35 # 466',
      total: 10.5,
    });

    const adminHistory = await request(context.app).get('/api/historial').set(authHeader(admin));
    expect(adminHistory.status).toBe(200);
    expect(adminHistory.body.map((item: { id_pedido: number }) => item.id_pedido).sort()).toEqual(
      [first.body.id_pedido, second.body.id_pedido].sort(),
    );
    expect(adminHistory.body[0]).toHaveProperty('nombre_usuario');

    const ownLast = await request(context.app)
      .get(`/api/ultimo-pedido/${cliente.usuario.id_usuario}`)
      .set(authHeader(cliente));
    expect(ownLast.status).toBe(200);
    expect(ownLast.body.id_pedido).toBe(first.body.id_pedido);

    const otherLast = await request(context.app)
      .get(`/api/ultimo-pedido/${cliente.usuario.id_usuario}`)
      .set(authHeader(otroCliente));
    expect(otherLast.status).toBe(403);

    const noOrders = await createUserWithRole(context, 'Cliente');
    const emptyLast = await request(context.app)
      .get(`/api/ultimo-pedido/${noOrders.usuario.id_usuario}`)
      .set(authHeader(noOrders));
    expect(emptyLast.status).toBe(404);
  });

  it('actualiza el estado del envío y del pedido solo con roles autorizados', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const ventas = await createUserWithRole(context, 'Ventas');
    const cliente = await createUserWithRole(context, 'Cliente');
    const catalog = await createCatalog(context, admin);
    const sale = await createSale(context, cliente, catalog, { cantidad: 1 });
    const shipment = await context.pool.query('SELECT id_envio FROM envios WHERE id_pedido = $1', [
      sale.body.id_pedido,
    ]);
    const idEnvio = shipment.rows[0].id_envio;

    expect(
      (
        await request(context.app)
          .put(`/api/envios/${idEnvio}`)
          .set(authHeader(cliente))
          .send({ estado_envio: 'Entregado' })
      ).status,
    ).toBe(403);

    expect(
      (
        await request(context.app)
          .put(`/api/envios/${idEnvio}`)
          .set(authHeader(ventas))
          .send({ estado_envio: 'Estado inválido' })
      ).status,
    ).toBe(400);

    const updated = await request(context.app)
      .put(`/api/envios/${idEnvio}`)
      .set(authHeader(ventas))
      .send({ estado_envio: 'Entregado' });
    expect(updated.status).toBe(200);

    const rows = await context.pool.query(
      `SELECT p.estado_pedido, e.estado_envio
       FROM pedidos p JOIN envios e ON e.id_pedido = p.id_pedido
       WHERE p.id_pedido = $1`,
      [sale.body.id_pedido],
    );
    expect(rows.rows[0]).toEqual({ estado_pedido: 'Entregado', estado_envio: 'Entregado' });

    const missing = await request(context.app)
      .put('/api/envios/99999')
      .set(authHeader(admin))
      .send({ estado_envio: 'Enviado' });
    expect(missing.status).toBe(404);
  });

  it('registra un pago simulado del propio pedido y rechaza datos de tarjeta', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const cliente = await createUserWithRole(context, 'Cliente');
    const otroCliente = await createUserWithRole(context, 'Cliente');
    const catalog = await createCatalog(context, admin);
    const sale = await createSale(context, cliente, catalog, { cantidad: 2 });

    const payment = await request(context.app).post('/api/pagos').set(authHeader(cliente)).send({
      id_pedido: sale.body.id_pedido,
      metodo_pago: 'Tarjeta simulada',
      referencia: 'ALBA-2026-001',
    });
    expect(payment.status).toBe(201);
    expect(payment.body.exito).toBe(true);

    const stored = await context.pool.query(
      `SELECT id_pedido, id_usuario, metodo_pago, referencia, monto
       FROM pagos WHERE id_pedido = $1`,
      [sale.body.id_pedido],
    );
    expect(stored.rows[0]).toMatchObject({
      id_pedido: sale.body.id_pedido,
      id_usuario: cliente.usuario.id_usuario,
      metodo_pago: 'Tarjeta simulada',
      referencia: 'ALBA-2026-001',
    });
    expect(Number(stored.rows[0].monto)).toBe(21);

    expect(
      (
        await request(context.app)
          .post('/api/pagos')
          .set(authHeader(cliente))
          .send({ id_pedido: sale.body.id_pedido, metodo_pago: 'Efectivo en tienda' })
      ).status,
    ).toBe(409);

    const foreignOrder = await request(context.app)
      .post('/api/pagos')
      .set(authHeader(otroCliente))
      .send({ id_pedido: sale.body.id_pedido, metodo_pago: 'Efectivo en tienda' });
    expect(foreignOrder.status).toBe(404);

    const cardData = await request(context.app).post('/api/pagos').set(authHeader(cliente)).send({
      id_pedido: sale.body.id_pedido,
      metodo_pago: 'Tarjeta simulada',
      tarjeta: '4111111111111111',
      cvv: '123',
      fecha_vencimiento: '12/30',
    });
    expect(cardData.status).toBe(400);

    const invalidMethod = await request(context.app)
      .post('/api/pagos')
      .set(authHeader(cliente))
      .send({ id_pedido: sale.body.id_pedido, metodo_pago: 'Criptomoneda' });
    expect(invalidMethod.status).toBe(400);

    const anonymous = await request(context.app).post('/api/pagos').send({
      id_pedido: sale.body.id_pedido,
      metodo_pago: 'Tarjeta simulada',
    });
    expect(anonymous.status).toBe(401);
  });
});
