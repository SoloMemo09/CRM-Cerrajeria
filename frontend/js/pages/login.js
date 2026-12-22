import { apiRequest } from '../lib/api.js';
import { routeForRole, saveTokens, saveUser } from '../lib/session.js';

const form = document.getElementById('login-form');
const message = document.getElementById('mensaje');

function showMessage(text, error = false) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle('is-error', error);
  message.classList.toggle('is-success', !error && Boolean(text));
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const correo = String(formData.get('correo') || '').trim();
  const contrasena = String(formData.get('contrasena') || '');

  if (!correo || !contrasena) {
    showMessage('Ingresa tu correo y contraseña.', true);
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const data = await apiRequest('/login', {
      method: 'POST',
      body: { correo, contrasena },
    });

    if (data?.exito && data.usuario && data.tokens) {
      const savedUser = saveUser(data.usuario);
      if (!savedUser) {
        showMessage('La respuesta de acceso no contiene un usuario válido.', true);
        return;
      }
      saveTokens(data.tokens);
      window.location.href = routeForRole(savedUser.tipo_usuario);
      return;
    }

    showMessage(data?.mensaje || 'Correo o contraseña incorrectos.', true);
  } catch (error) {
    showMessage(error.message || 'No se pudo iniciar sesión.', true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});
