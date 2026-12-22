import { API_BASE_URL } from '../config.js';
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './session.js';

export function buildApiUrl(path) {
  const base = API_BASE_URL.replace(/\/+$/, '');
  const cleanPath = String(path ?? '').replace(/^\/+/, '');
  return `${base}/${cleanPath}`;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function isAuthEndpoint(path) {
  const cleanPath = `/${String(path ?? '').replace(/^\/+/, '')}`;
  return ['/login', '/registro', '/refresh', '/logout'].includes(cleanPath);
}

let refreshInFlight = null;

async function refreshSession(requestFetch) {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await requestFetch(buildApiUrl('/refresh'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        const data = await readJson(response);
        if (!response.ok || !data?.tokens?.accessToken) {
          clearSession();
          return false;
        }
        saveTokens(data.tokens);
        return true;
      } catch {
        clearSession();
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }

  return refreshInFlight;
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers = {}, signal, fetchImpl: optionFetchImpl } = {},
  fetchImpl = globalThis.fetch,
) {
  const requestFetch = optionFetchImpl ?? fetchImpl;
  const requestHeaders = { ...headers };
  const options = { method, headers: requestHeaders, signal };
  const authEndpoint = isAuthEndpoint(path);

  if (!authEndpoint && !requestHeaders.Authorization) {
    const accessToken = getAccessToken();
    if (accessToken) requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response = await requestFetch(buildApiUrl(path), options);
  let data = await readJson(response);

  if (response.status === 401 && !authEndpoint && getRefreshToken()) {
    const refreshed = await refreshSession(requestFetch);
    if (refreshed) {
      const accessToken = getAccessToken();
      if (accessToken) requestHeaders.Authorization = `Bearer ${accessToken}`;
      response = await requestFetch(buildApiUrl(path), options);
      data = await readJson(response);
    }
  }

  if (!response.ok) {
    const error = new Error(data?.mensaje || data?.error || `Error ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
