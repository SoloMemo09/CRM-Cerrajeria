import { apiRequest } from '../lib/api.js';

const form = document.getElementById('registro-form');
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
  const nombre = String(formData.get('nombre') || '').trim();
  const correo = String(formData.get('correo') || '').trim();
  const contrasena = String(formData.get('contrasena') || '');
  const confirmar = String(formData.get('confirmar') || '');

  if (contrasena !== confirmar) {
    showMessage('Las contraseñas no coinciden.', true);
    return;
  }
  if (!nombre || !correo || !contrasena) {
    showMessage('Completa todos los campos.', true);
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  try {
    const data = await apiRequest('/registro', {
      method: 'POST',
      body: { nombre, correo, contrasena },
    });

    if (data?.exito) {
      showMessage('Registro exitoso. Ahora puedes iniciar sesión.');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 800);
      return;
    }

    showMessage(data?.mensaje || 'No se pudo crear la cuenta.', true);
  } catch (error) {
    showMessage(error.message || 'No se pudo crear la cuenta.', true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});
