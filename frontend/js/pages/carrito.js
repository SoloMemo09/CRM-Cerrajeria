import { apiRequest } from '../lib/api.js';
import {
  cartTotal,
  clearStoredCart,
  loadCart,
  removeItem,
  saveCart,
} from '../lib/cart.js';
import { formatPrice } from '../lib/format.js';
import { getStoredUser } from '../lib/session.js';

const contenedor = document.getElementById('contenedor-carrito');
const totalElemento = document.getElementById('total');
const botonPagar = document.getElementById('pagar-ahora');
const botonVaciar = document.getElementById('vaciar-carrito');
let carrito = loadCart();

function crearItem(producto) {
  const item = document.createElement('div');
  item.className = 'item';

  const info = document.createElement('div');
  info.className = 'info';

  const titulo = document.createElement('h2');
  titulo.textContent = producto.nombre;

  const cantidad = document.createElement('p');
  cantidad.textContent = `Cantidad: ${producto.cantidad}`;

  const subtotal = document.createElement('span');
  subtotal.className = 'precio';
  subtotal.textContent = `Subtotal: ${formatPrice(producto.precio * producto.cantidad)}`;

  info.append(titulo, cantidad, subtotal);

  const acciones = document.createElement('div');
  acciones.className = 'acciones';

  const eliminar = document.createElement('button');
  eliminar.type = 'button';
  eliminar.className = 'eliminar';
  eliminar.dataset.action = 'remove-item';
  eliminar.dataset.productId = String(producto.id_producto);
  eliminar.textContent = 'Eliminar';

  acciones.appendChild(eliminar);
  item.append(info, acciones);
  return item;
}

function mostrarCarrito() {
  if (!contenedor) return;
  contenedor.replaceChildren();

  if (carrito.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'empty-state';
    vacio.textContent = 'Tu carrito está vacío.';
    contenedor.appendChild(vacio);
  } else {
    carrito.forEach((producto) => contenedor.appendChild(crearItem(producto)));
  }

  if (totalElemento) {
    totalElemento.textContent = formatPrice(cartTotal(carrito));
  }
  if (botonPagar) botonPagar.disabled = carrito.length === 0;
  if (botonVaciar) botonVaciar.disabled = carrito.length === 0;
}

async function confirmarCompra() {
  if (carrito.length === 0) {
    alert('Tu carrito está vacío.');
    return;
  }

  const direccion = prompt('Ingresa tu dirección de envío:');
  if (!direccion || !direccion.trim()) {
    alert('Dirección requerida para continuar.');
    return;
  }

  const usuario = getStoredUser();
  if (!usuario) {
    alert('Debes iniciar sesión para realizar una compra.');
    window.location.href = 'login.html';
    return;
  }

  try {
    const data = await apiRequest('/ventas', {
      method: 'POST',
      body: {
        carrito: carrito.map(({ id_producto, cantidad }) => ({ id_producto, cantidad })),
        direccion_envio: direccion.trim(),
      },
    });

    if (data?.id_pedido) {
      localStorage.setItem('ultimoPedido', String(data.id_pedido));
      alert(data.mensaje || '¡Compra completada!');
      carrito = [];
      clearStoredCart();
      mostrarCarrito();
      window.location.href = 'validar_pago.html';
    } else {
      alert(`Error: ${data?.mensaje || 'No se recibió el ID del pedido.'}`);
    }
  } catch (error) {
    console.error('Error en la venta:', error);
    alert(error.message || 'Error al procesar la venta.');
  }
}

contenedor?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action="remove-item"]');
  if (!button) return;
  carrito = removeItem(carrito, button.dataset.productId);
  saveCart(carrito);
  mostrarCarrito();
});

botonVaciar?.addEventListener('click', () => {
  carrito = [];
  clearStoredCart();
  mostrarCarrito();
});

botonPagar?.addEventListener('click', confirmarCompra);

mostrarCarrito();
