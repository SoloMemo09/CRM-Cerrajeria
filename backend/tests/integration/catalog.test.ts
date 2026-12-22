import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  authHeader,
  createCatalog,
  createTestContext,
  createUserWithRole,
} from '../helpers/test-app.js';

describe('catálogo: categorías, proveedores y productos', () => {
  it('permite administrar el catálogo y expone productos públicos enriquecidos', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');

    const categoria = await request(context.app)
      .post('/api/categorias')
      .set(authHeader(admin))
      .send({ nombre: '  Chips  ' });
    expect(categoria.status).toBe(201);
    expect(categoria.body).toMatchObject({ exito: true, id_categoria: expect.any(Number) });

    const proveedor = await request(context.app)
      .post('/api/proveedores')
      .set(authHeader(admin))
      .send({ nombre: 'JMA', correo: 'jma@example.com', telefono: '9991234567' });
    expect(proveedor.status).toBe(201);
    expect(proveedor.body).toMatchObject({ exito: true, id_proveedor: expect.any(Number) });

    const producto = await request(context.app).post('/api/productos').set(authHeader(admin)).send({
      nombre: 'Chip ID48',
      descripcion: 'Chip transponder ID48',
      precio: 125.5,
      cantidad_stock: 7,
      id_categoria: categoria.body.id_categoria,
      id_proveedor: proveedor.body.id_proveedor,
    });
    expect(producto.status).toBe(201);
    expect(producto.body).toMatchObject({ exito: true, id_producto: expect.any(Number) });

    const publicList = await request(context.app).get('/api/productos');
    expect(publicList.status).toBe(200);
    expect(publicList.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id_producto: producto.body.id_producto,
          nombre: 'Chip ID48',
          descripcion: 'Chip transponder ID48',
          precio: 125.5,
          cantidad_stock: 7,
          categoria: 'Chips',
          proveedor: 'JMA',
          id_categoria: categoria.body.id_categoria,
          id_proveedor: proveedor.body.id_proveedor,
        }),
      ]),
    );

    const updated = await request(context.app)
      .put(`/api/productos/${producto.body.id_producto}`)
      .set(authHeader(admin))
      .send({
        nombre: 'Chip ID48 Plus',
        descripcion: 'Versión actualizada',
        precio: 150,
        cantidad_stock: 4,
        id_categoria: categoria.body.id_categoria,
        id_proveedor: proveedor.body.id_proveedor,
      });
    expect(updated.status).toBe(200);

    const afterUpdate = await request(context.app).get('/api/productos');
    expect(
      afterUpdate.body.find(
        (item: { id_producto: number }) => item.id_producto === producto.body.id_producto,
      ),
    ).toMatchObject({
      nombre: 'Chip ID48 Plus',
      precio: 150,
      cantidad_stock: 4,
    });

    const deletedProduct = await request(context.app)
      .delete(`/api/productos/${producto.body.id_producto}`)
      .set(authHeader(admin));
    expect(deletedProduct.status).toBe(200);

    const missingProduct = await request(context.app)
      .delete(`/api/productos/${producto.body.id_producto}`)
      .set(authHeader(admin));
    expect(missingProduct.status).toBe(404);
  });

  it('actualiza y elimina categorías y proveedores con validaciones', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');

    const categoria = await request(context.app)
      .post('/api/categorias')
      .set(authHeader(admin))
      .send({ nombre: 'Temporal' });
    const updatedCategory = await request(context.app)
      .put(`/api/categorias/${categoria.body.id_categoria}`)
      .set(authHeader(admin))
      .send({ nombre: 'Renombrada' });
    expect(updatedCategory.status).toBe(200);

    const duplicateCategory = await request(context.app)
      .post('/api/categorias')
      .set(authHeader(admin))
      .send({ nombre: 'Renombrada' });
    expect(duplicateCategory.status).toBe(409);

    const proveedor = await request(context.app)
      .post('/api/proveedores')
      .set(authHeader(admin))
      .send({ nombre: 'Proveedor X', correo: 'provex@example.com', telefono: '9998887777' });
    const updatedSupplier = await request(context.app)
      .put(`/api/proveedores/${proveedor.body.id_proveedor}`)
      .set(authHeader(admin))
      .send({ nombre: 'Proveedor Y', correo: 'provey@example.com', telefono: '9998886666' });
    expect(updatedSupplier.status).toBe(200);

    const suppliers = await request(context.app).get('/api/proveedores').set(authHeader(admin));
    expect(suppliers.status).toBe(200);
    expect(suppliers.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id_proveedor: proveedor.body.id_proveedor,
          nombre: 'Proveedor Y',
          correo: 'provey@example.com',
          telefono: '9998886666',
        }),
      ]),
    );

    expect(
      (
        await request(context.app)
          .delete(`/api/categorias/${categoria.body.id_categoria}`)
          .set(authHeader(admin))
      ).status,
    ).toBe(200);
    expect(
      (
        await request(context.app)
          .delete(`/api/proveedores/${proveedor.body.id_proveedor}`)
          .set(authHeader(admin))
      ).status,
    ).toBe(200);

    expect(
      (
        await request(context.app)
          .delete(`/api/categorias/${categoria.body.id_categoria}`)
          .set(authHeader(admin))
      ).status,
    ).toBe(404);
    expect(
      (
        await request(context.app)
          .delete(`/api/proveedores/${proveedor.body.id_proveedor}`)
          .set(authHeader(admin))
      ).status,
    ).toBe(404);
  });

  it('aplica RBAC y valida llaves foráneas e integridad referencial', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const empleado = await createUserWithRole(context, 'Empleado');
    const proveedorUser = await createUserWithRole(context, 'Proveedor');
    const ventas = await createUserWithRole(context, 'Ventas');
    const cliente = await createUserWithRole(context, 'Cliente');

    const categoria = await request(context.app)
      .post('/api/categorias')
      .set(authHeader(admin))
      .send({ nombre: 'Categoría RBAC' });
    const proveedor = await request(context.app)
      .post('/api/proveedores')
      .set(authHeader(admin))
      .send({ nombre: 'Proveedor RBAC', correo: 'rbac@example.com', telefono: '9990001111' });

    const payload = {
      nombre: 'Producto RBAC',
      descripcion: 'Prueba de permisos',
      precio: 20,
      cantidad_stock: 2,
      id_categoria: categoria.body.id_categoria,
      id_proveedor: proveedor.body.id_proveedor,
    };

    expect((await request(context.app).post('/api/productos').send(payload)).status).toBe(401);
    expect(
      (await request(context.app).post('/api/productos').set(authHeader(cliente)).send(payload))
        .status,
    ).toBe(403);
    expect(
      (await request(context.app).post('/api/productos').set(authHeader(ventas)).send(payload))
        .status,
    ).toBe(403);
    expect(
      (
        await request(context.app)
          .post('/api/productos')
          .set(authHeader(proveedorUser))
          .send(payload)
      ).status,
    ).toBe(201);
    expect(
      (
        await request(context.app)
          .post('/api/productos')
          .set(authHeader(empleado))
          .send({ ...payload, nombre: 'Producto Empleado' })
      ).status,
    ).toBe(201);
    expect(
      (
        await request(context.app)
          .post('/api/categorias')
          .set(authHeader(empleado))
          .send({ nombre: 'No autorizada' })
      ).status,
    ).toBe(403);
    expect(
      (await request(context.app).get('/api/proveedores').set(authHeader(cliente))).status,
    ).toBe(403);

    const invalidPayload = await request(context.app)
      .post('/api/productos')
      .set(authHeader(admin))
      .send({ ...payload, precio: -1, cantidad_stock: 1.5 });
    expect(invalidPayload.status).toBe(400);

    const badForeignKey = await request(context.app)
      .post('/api/productos')
      .set(authHeader(admin))
      .send({ ...payload, id_categoria: 99999, id_proveedor: 99999 });
    expect(badForeignKey.status).toBe(400);

    const blockedDelete = await request(context.app)
      .delete(`/api/categorias/${categoria.body.id_categoria}`)
      .set(authHeader(admin));
    expect(blockedDelete.status).toBe(409);
  });

  it('rechaza productos inexistentes al actualizar y datos inválidos de proveedores', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');

    const missing = await request(context.app)
      .put('/api/productos/99999')
      .set(authHeader(admin))
      .send({
        nombre: 'Nada',
        descripcion: 'Nada',
        precio: 1,
        cantidad_stock: 1,
        id_categoria: 1,
        id_proveedor: 1,
      });
    expect(missing.status).toBe(404);

    const invalidSupplier = await request(context.app)
      .post('/api/proveedores')
      .set(authHeader(admin))
      .send({ nombre: '', correo: 'mal-correo', telefono: '' });
    expect(invalidSupplier.status).toBe(400);

    const catalog = await createCatalog(context, admin);
    const blockedProduct = await request(context.app)
      .delete(`/api/proveedores/${catalog.proveedorId}`)
      .set(authHeader(admin));
    expect(blockedProduct.status).toBe(409);
  });
});
