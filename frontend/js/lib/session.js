const STORAGE_KEY = 'usuario';
const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

const ROLE_BY_NORMALIZED_NAME = {
  administrador: 'Administrador',
  empleado: 'Empleado',
  ventas: 'Ventas',
  'área de ventas': 'Ventas',
  'area de ventas': 'Ventas',
  proveedor: 'Proveedor',
  cliente: 'Cliente',
};

export function normalizeRole(role) {
  const key = String(role ?? '')
    .trim()
    .toLowerCase();
  return ROLE_BY_NORMALIZED_NAME[key] ?? 'Cliente';
}

export function normalizeUser(user) {
  if (!user || typeof user !== 'object') return null;

  const id = Number(user.id_usuario);
  if (!Number.isFinite(id)) return null;

  return {
    ...user,
    id_usuario: id,
    tipo_usuario: normalizeRole(user.tipo_usuario),
  };
}

export function getStoredUser(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveUser(user, storage = globalThis.localStorage) {
  const normalized = normalizeUser(user);
  if (!normalized) return null;
  storage?.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function clearUser(storage = globalThis.localStorage) {
  storage?.removeItem(STORAGE_KEY);
}

function readToken(storage, key) {
  try {
    const token = storage?.getItem(key);
    return typeof token === 'string' && token ? token : null;
  } catch {
    return null;
  }
}

function writeToken(storage, key, value) {
  try {
    if (typeof value === 'string' && value) {
      storage?.setItem(key, value);
    } else {
      storage?.removeItem(key);
    }
  } catch {
    // Storage puede no estar disponible; la sesión sigue siendo utilizable en memoria.
  }
}

export function getAccessToken(storage = globalThis.localStorage) {
  return readToken(storage, ACCESS_TOKEN_KEY);
}

export function getRefreshToken(storage = globalThis.localStorage) {
  return readToken(storage, REFRESH_TOKEN_KEY);
}

export function saveTokens(tokens, storage = globalThis.localStorage) {
  writeToken(storage, ACCESS_TOKEN_KEY, tokens?.accessToken);
  writeToken(storage, REFRESH_TOKEN_KEY, tokens?.refreshToken);
}

export function clearTokens(storage = globalThis.localStorage) {
  writeToken(storage, ACCESS_TOKEN_KEY, null);
  writeToken(storage, REFRESH_TOKEN_KEY, null);
}

export function clearSession(storage = globalThis.localStorage) {
  clearUser(storage);
  clearTokens(storage);
}

export function routeForRole(role) {
  switch (normalizeRole(role)) {
    case 'Administrador':
      return 'admin.html';
    case 'Empleado':
      return 'InterfazEmp.html';
    case 'Ventas':
      return 'InterfazVent.html';
    case 'Proveedor':
      return 'InterfazProv.html';
    default:
      return 'index.html';
  }
}
