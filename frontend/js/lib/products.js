import { formatPrice, productImageUrl } from './format.js';

export function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'producto-card';

  const image = document.createElement('img');
  image.src = productImageUrl(product?.nombre);
  image.alt = String(product?.nombre || 'Producto');
  image.loading = 'lazy';
  image.addEventListener('error', () => {
    if (image.dataset.fallbackApplied === 'true') return;
    image.dataset.fallbackApplied = 'true';
    image.src = 'img/llaves.jpg';
  });

  const title = document.createElement('h2');
  title.textContent = String(product?.nombre || 'Producto sin nombre');

  const description = document.createElement('p');
  description.textContent = String(product?.descripcion || 'Sin descripción');

  const price = document.createElement('span');
  price.className = 'precio';
  price.textContent = formatPrice(product?.precio);

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Agregar al carrito';
  button.dataset.action = 'add-to-cart';
  button.dataset.productId = String(product?.id_producto ?? '');
  button.disabled = !Number.isFinite(Number(product?.id_producto));

  card.append(image, title, description, price, button);
  return card;
}

export function renderProductList(
  container,
  products,
  { emptyMessage = 'No se encontraron productos.' } = {},
) {
  if (!container) return;
  container.replaceChildren();

  if (!Array.isArray(products) || products.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = emptyMessage;
    container.appendChild(empty);
    return;
  }

  products.forEach((product) => container.appendChild(createProductCard(product)));
}
