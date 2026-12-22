import { describe, expect, it } from 'vitest';
import {
  clearSession,
  clearTokens,
  clearUser,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  normalizeRole,
  normalizeUser,
  routeForRole,
  saveTokens,
  saveUser,
} from '../js/lib/session.js';

function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe('session helpers', () => {
  it('normalizes legacy and modern role names', () => {
    expect(normalizeRole('administrador')).toBe('Administrador');
    expect(normalizeRole('Empleado')).toBe('Empleado');
    expect(normalizeRole('Área de ventas')).toBe('Ventas');
    expect(normalizeRole('area de ventas')).toBe('Ventas');
    expect(normalizeRole('Ventas')).toBe('Ventas');
    expect(normalizeRole('proveedor')).toBe('Proveedor');
    expect(normalizeRole('cliente')).toBe('Cliente');
    expect(normalizeRole('rol-desconocido')).toBe('Cliente');
    expect(normalizeRole(null)).toBe('Cliente');
  });

  it('normalizes stored users and rejects invalid records', () => {
    expect(
      normalizeUser({
        id_usuario: '7',
        nombre: 'Ana',
        tipo_usuario: 'Área de ventas',
        correo: 'ana@example.com',
      }),
    ).toEqual({
      id_usuario: 7,
      nombre: 'Ana',
      tipo_usuario: 'Ventas',
      correo: 'ana@example.com',
    });

    expect(normalizeUser({ nombre: 'Sin ID' })).toBeNull();
    expect(normalizeUser(null)).toBeNull();
  });

  it('saves, reads and clears the user from storage', () => {
    const storage = createStorage();
    const saved = saveUser({ id_usuario: 3, nombre: 'Luis', tipo_usuario: 'proveedor' }, storage);

    expect(saved.tipo_usuario).toBe('Proveedor');
    expect(getStoredUser(storage)).toEqual(saved);

    clearUser(storage);
    expect(getStoredUser(storage)).toBeNull();
  });

  it('maps roles to their dashboard pages', () => {
    expect(routeForRole('Administrador')).toBe('admin.html');
    expect(routeForRole('Empleado')).toBe('InterfazEmp.html');
    expect(routeForRole('Área de ventas')).toBe('InterfazVent.html');
    expect(routeForRole('Proveedor')).toBe('InterfazProv.html');
    expect(routeForRole('Cliente')).toBe('index.html');
  });

  it('stores, reads and clears JWT tokens', () => {
    const storage = createStorage();

    expect(getAccessToken(storage)).toBeNull();
    expect(getRefreshToken(storage)).toBeNull();

    saveTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' }, storage);
    expect(getAccessToken(storage)).toBe('access-1');
    expect(getRefreshToken(storage)).toBe('refresh-1');

    saveTokens({ accessToken: 'access-2' }, storage);
    expect(getAccessToken(storage)).toBe('access-2');
    expect(getRefreshToken(storage)).toBeNull();

    clearTokens(storage);
    expect(getAccessToken(storage)).toBeNull();
  });

  it('clears user and tokens together when closing the session', () => {
    const storage = createStorage();
    saveUser({ id_usuario: 5, nombre: 'Eva', tipo_usuario: 'Cliente' }, storage);
    saveTokens({ accessToken: 'a', refreshToken: 'r' }, storage);

    clearSession(storage);

    expect(getStoredUser(storage)).toBeNull();
    expect(getAccessToken(storage)).toBeNull();
    expect(getRefreshToken(storage)).toBeNull();
  });
});
