import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  authHeader,
  createTestContext,
  createUserWithRole,
  loginUser,
  uniqueEmail,
} from '../helpers/test-app.js';

describe('módulo de usuarios', () => {
  it('permite al administrador crear, listar, actualizar y eliminar usuarios', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const correo = uniqueEmail('empleado');

    const created = await request(context.app).post('/api/usuarios').set(authHeader(admin)).send({
      nombre: 'Marta',
      apellido: 'Ruiz',
      correo,
      telefono: '9991112233',
      direccion: 'Calle 10 # 20',
      tipo_usuario: 'Empleado',
      password: 'ClaveSegura123!',
    });

    expect(created.status).toBe(201);
    expect(created.body.exito).toBe(true);
    expect(created.body.id_usuario).toEqual(expect.any(Number));

    const list = await request(context.app).get('/api/usuarios').set(authHeader(admin));
    expect(list.status).toBe(200);
    const user = list.body.find((item: { correo: string }) => item.correo === correo);
    expect(user).toMatchObject({
      nombre: 'Marta',
      apellido: 'Ruiz',
      telefono: '9991112233',
      direccion: 'Calle 10 # 20',
      tipo_usuario: 'Empleado',
    });
    expect(user).not.toHaveProperty('password_hash');
    expect(user).not.toHaveProperty('password');

    const login = await loginUser(context, { correo });
    expect(login.status).toBe(200);
    expect(login.body.usuario.tipo_usuario).toBe('Empleado');

    const updated = await request(context.app)
      .put(`/api/usuarios/${user.id_usuario}`)
      .set(authHeader(admin))
      .send({
        nombre: 'Marta Elena',
        apellido: 'Ruiz Díaz',
        correo,
        telefono: '9994445566',
        direccion: 'Calle 15 # 30',
        tipo_usuario: 'Ventas',
      });
    expect(updated.status).toBe(200);

    const afterUpdate = await request(context.app).get('/api/usuarios').set(authHeader(admin));
    expect(
      afterUpdate.body.find((item: { id_usuario: number }) => item.id_usuario === user.id_usuario),
    ).toMatchObject({
      nombre: 'Marta Elena',
      tipo_usuario: 'Ventas',
    });

    const deleted = await request(context.app)
      .delete(`/api/usuarios/${user.id_usuario}`)
      .set(authHeader(admin));
    expect(deleted.status).toBe(200);

    const missing = await request(context.app)
      .delete(`/api/usuarios/${user.id_usuario}`)
      .set(authHeader(admin));
    expect(missing.status).toBe(404);
  });

  it('rechaza roles inválidos, correos duplicados y accesos no administrativos', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');
    const ventas = await createUserWithRole(context, 'Ventas');
    const correo = uniqueEmail('duplicado-user');

    const forbidden = await request(context.app)
      .post('/api/usuarios')
      .set(authHeader(ventas))
      .send({
        nombre: 'No',
        apellido: 'Permitido',
        correo,
        telefono: '9990000000',
        direccion: 'Calle',
        tipo_usuario: 'Ventas',
        password: 'ClaveSegura123!',
      });
    expect(forbidden.status).toBe(403);

    const invalidRole = await request(context.app)
      .post('/api/usuarios')
      .set(authHeader(admin))
      .send({
        nombre: 'Rol',
        apellido: 'Malo',
        correo: uniqueEmail('rol-malo'),
        telefono: '9990000000',
        direccion: 'Calle',
        tipo_usuario: 'Área de ventas',
        password: 'ClaveSegura123!',
      });
    expect(invalidRole.status).toBe(400);

    const basePayload = {
      nombre: 'Duplicado',
      apellido: 'Uno',
      correo,
      telefono: '9990000000',
      direccion: 'Calle',
      tipo_usuario: 'Cliente',
      password: 'ClaveSegura123!',
    };
    expect(
      (await request(context.app).post('/api/usuarios').set(authHeader(admin)).send(basePayload))
        .status,
    ).toBe(201);

    const duplicate = await request(context.app)
      .post('/api/usuarios')
      .set(authHeader(admin))
      .send(basePayload);
    expect(duplicate.status).toBe(409);

    const { password: _password, ...updatePayload } = basePayload;
    const notFound = await request(context.app)
      .put('/api/usuarios/99999')
      .set(authHeader(admin))
      .send({ ...updatePayload, tipo_usuario: 'Empleado' });
    expect(notFound.status).toBe(404);
  });
});
