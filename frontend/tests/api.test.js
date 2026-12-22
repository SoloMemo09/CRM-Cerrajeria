import { afterEach, describe, expect, it } from 'vitest';
import { apiRequest, buildApiUrl } from '../js/lib/api.js';
import { getAccessToken, getRefreshToken, getStoredUser, saveTokens, saveUser } from '../js/lib/session.js';

function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

const originalStorage = globalThis.localStorage;

afterEach(() => {
  if (originalStorage === undefined) {
    delete globalThis.localStorage;
  } else {
    globalThis.localStorage = originalStorage;
  }
});

describe('api helpers', () => {
  it('builds API URLs from the configured base', () => {
    expect(buildApiUrl('/productos')).toBe('http://localhost:3000/api/productos');
    expect(buildApiUrl('productos')).toBe('http://localhost:3000/api/productos');
  });

  it('sends JSON requests and returns parsed data', async () => {
    let captured;
    const fetchImpl = async (url, options) => {
      captured = { url, options };
      return jsonResponse(200, { exito: true, mensaje: 'Listo' });
    };

    const result = await apiRequest('/productos', { method: 'POST', body: { nombre: 'X' } }, fetchImpl);

    expect(result).toEqual({ exito: true, mensaje: 'Listo' });
    expect(captured.url).toBe('http://localhost:3000/api/productos');
    expect(captured.options.method).toBe('POST');
    expect(captured.options.headers['Content-Type']).toBe('application/json');
    expect(captured.options.body).toBe(JSON.stringify({ nombre: 'X' }));
  });

  it('throws an error with the API message on HTTP failures', async () => {
    const fetchImpl = async () => jsonResponse(400, { mensaje: 'Datos inválidos' });

    await expect(
      apiRequest('/productos', { method: 'POST', body: {} }, fetchImpl),
    ).rejects.toThrow('Datos inválidos');
  });

  it('attaches the access token from the session', async () => {
    globalThis.localStorage = createStorage();
    saveTokens({ accessToken: 'jwt-access', refreshToken: 'jwt-refresh' });
    let captured;

    await apiRequest('/usuarios', {}, async (url, options) => {
      captured = { url, options };
      return jsonResponse(200, []);
    });

    expect(captured.options.headers.Authorization).toBe('Bearer jwt-access');
  });

  it('refreshes an expired access token once and retries the request', async () => {
    globalThis.localStorage = createStorage();
    saveUser({ id_usuario: 1, nombre: 'Ana', tipo_usuario: 'Cliente' });
    saveTokens({ accessToken: 'viejo', refreshToken: 'refresh-1' });
    const calls = [];
    const fetchImpl = async (url, options) => {
      calls.push({ url, options });
      if (url.endsWith('/refresh')) {
        return jsonResponse(200, {
          exito: true,
          tokens: { accessToken: 'nuevo', refreshToken: 'refresh-2' },
        });
      }
      const attempts = calls.filter((call) => call.url.endsWith('/usuarios')).length;
      if (attempts === 1) return jsonResponse(401, { mensaje: 'Token expirado' });
      return jsonResponse(200, [{ id_usuario: 1 }]);
    };

    const result = await apiRequest('/usuarios', {}, fetchImpl);

    expect(result).toEqual([{ id_usuario: 1 }]);
    expect(calls).toHaveLength(3);
    expect(calls[1].url).toBe('http://localhost:3000/api/refresh');
    expect(calls[1].options.body).toBe(JSON.stringify({ refreshToken: 'refresh-1' }));
    expect(calls[2].options.headers.Authorization).toBe('Bearer nuevo');
    expect(getAccessToken()).toBe('nuevo');
    expect(getRefreshToken()).toBe('refresh-2');
  });

  it('clears the session when refreshing fails', async () => {
    globalThis.localStorage = createStorage();
    saveUser({ id_usuario: 1, nombre: 'Ana', tipo_usuario: 'Cliente' });
    saveTokens({ accessToken: 'viejo', refreshToken: 'refresh-1' });
    const fetchImpl = async (url) => {
      if (url.endsWith('/refresh')) return jsonResponse(401, { mensaje: 'Refresh inválido' });
      return jsonResponse(401, { mensaje: 'Token expirado' });
    };

    await expect(apiRequest('/usuarios', {}, fetchImpl)).rejects.toThrow('Token expirado');
    expect(getStoredUser()).toBeNull();
    expect(getAccessToken()).toBeNull();
  });

  it('does not try to refresh when there is no refresh token', async () => {
    globalThis.localStorage = createStorage();
    let calls = 0;
    const fetchImpl = async (url) => {
      calls += 1;
      if (url.endsWith('/refresh')) return jsonResponse(200, {});
      return jsonResponse(401, { mensaje: 'No autorizado' });
    };

    await expect(apiRequest('/usuarios', {}, fetchImpl)).rejects.toThrow('No autorizado');
    expect(calls).toBe(1);
  });
});
