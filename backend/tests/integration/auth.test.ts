import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  createTestContext,
  createUserWithRole,
  loginUser,
  registerUser,
  uniqueEmail,
} from '../helpers/test-app.js';

describe('autenticación y RBAC', () => {
  it('registra clientes con contraseña hasheada y sin exponer secretos', async () => {
    const context = await createTestContext();
    const correo = uniqueEmail('registro');

    const response = await registerUser(context, { correo, nombre: 'Ana López' });

    expect(response.status).toBe(201);
    expect(response.body.exito).toBe(true);
    expect(response.body.usuario).not.toHaveProperty('password');
    expect(response.body.usuario).not.toHaveProperty('password_hash');

    const stored = await context.pool.query(
      'SELECT password_hash, tipo_usuario FROM usuarios WHERE correo = $1',
      [correo],
    );
    expect(stored.rows[0].tipo_usuario).toBe('Cliente');
    expect(stored.rows[0].password_hash).not.toBe('ClaveSegura123!');
    expect(stored.rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('rechaza correos duplicados y datos inválidos', async () => {
    const context = await createTestContext();
    const correo = uniqueEmail('duplicado');

    expect((await registerUser(context, { correo })).status).toBe(201);

    const duplicate = await registerUser(context, { correo });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.exito).toBe(false);

    const invalidEmail = await request(context.app)
      .post('/api/registro')
      .send({ nombre: 'X', correo: 'no-es-correo', contrasena: 'ClaveSegura123!' });
    expect(invalidEmail.status).toBe(400);

    const shortPassword = await request(context.app)
      .post('/api/registro')
      .send({ nombre: 'X', correo: uniqueEmail('corta'), contrasena: '123' });
    expect(shortPassword.status).toBe(400);
  });

  it('inicia sesión con tokens JWT y rechaza credenciales incorrectas', async () => {
    const context = await createTestContext();
    const correo = uniqueEmail('login');
    await registerUser(context, { correo, nombre: 'Luis Pérez' });

    const success = await loginUser(context, { correo });
    expect(success.status).toBe(200);
    expect(success.body.exito).toBe(true);
    expect(success.body.usuario).toMatchObject({
      nombre: 'Luis Pérez',
      correo,
      tipo_usuario: 'Cliente',
    });
    expect(success.body.usuario).not.toHaveProperty('password_hash');
    expect(typeof success.body.tokens.accessToken).toBe('string');
    expect(typeof success.body.tokens.refreshToken).toBe('string');

    const wrongPassword = await loginUser(context, { correo, contrasena: 'Incorrecta123!' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.exito).toBe(false);

    const missingUser = await loginUser(context, { correo: uniqueEmail('fantasma') });
    expect(missingUser.status).toBe(401);
    expect(missingUser.body.mensaje).toBe(wrongPassword.body.mensaje);
  });

  it('protege endpoints administrativos con autenticación y rol', async () => {
    const context = await createTestContext();

    const anonymous = await request(context.app).get('/api/usuarios');
    expect(anonymous.status).toBe(401);

    const client = await createUserWithRole(context, 'Cliente');
    const forbidden = await request(context.app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${client.accessToken}`);
    expect(forbidden.status).toBe(403);

    const admin = await createUserWithRole(context, 'Administrador');
    const allowed = await request(context.app)
      .get('/api/usuarios')
      .set('Authorization', `Bearer ${admin.accessToken}`);
    expect(allowed.status).toBe(200);
    expect(Array.isArray(allowed.body)).toBe(true);
  });

  it('rota refresh tokens y permite revocarlos con logout', async () => {
    const context = await createTestContext();
    const correo = uniqueEmail('refresh');
    await registerUser(context, { correo });
    const login = await loginUser(context, { correo });
    const oldRefresh = login.body.tokens.refreshToken;

    const refreshed = await request(context.app)
      .post('/api/refresh')
      .send({ refreshToken: oldRefresh });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.tokens.refreshToken).not.toBe(oldRefresh);

    const reused = await request(context.app)
      .post('/api/refresh')
      .send({ refreshToken: oldRefresh });
    expect(reused.status).toBe(401);

    const logout = await request(context.app)
      .post('/api/logout')
      .send({ refreshToken: refreshed.body.tokens.refreshToken });
    expect(logout.status).toBe(200);

    const afterLogout = await request(context.app)
      .post('/api/refresh')
      .send({ refreshToken: refreshed.body.tokens.refreshToken });
    expect(afterLogout.status).toBe(401);
  });

  it('rechaza access tokens ausentes, alterados o usados como refresh', async () => {
    const context = await createTestContext();
    const admin = await createUserWithRole(context, 'Administrador');

    const altered = await request(context.app)
      .get('/api/usuarios')
      .set('Authorization', `${admin.accessToken}alterado`);
    expect(altered.status).toBe(401);

    const asRefresh = await request(context.app)
      .post('/api/refresh')
      .send({ refreshToken: admin.accessToken });
    expect(asRefresh.status).toBe(401);
  });
});
