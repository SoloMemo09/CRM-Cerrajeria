function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null;

  const id = Number(item.id_producto);
  const price = Number(item.precio);
  const nombre = typeof item.nombre === 'string' ? item.nombre.trim() : '';
  if (!Number.isFinite(id) || !Number.isFinite(price) || !nombre) return null;

  const rawQuantity = Number(item.cantidad);
  const cantidad = Number.isFinite(rawQuantity) && rawQuantity > 0 ? Math.floor(rawQuantity) : 1;

  return { id_producto: id, nombre, precio: price, cantidad };
}

export function normalizeCart(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normalizeItem).filter(Boolean);
}

export function addItem(cart, product) {
  const items = normalizeCart(cart);
  const incoming = normalizeItem({ ...product, cantidad: product?.cantidad ?? 1 });
  if (!incoming) return items;

  const index = items.findIndex((item) => item.id_producto === incoming.id_producto);
  if (index !== -1) {
    return items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, cantidad: item.cantidad + incoming.cantidad } : item,
    );
  }
  return [...items, incoming];
}

export function removeItem(cart, idProducto) {
  const target = Number(idProducto);
  return normalizeCart(cart).filter((item) => item.id_producto !== target);
}

export function cartTotal(cart) {
  const total = normalizeCart(cart).reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0,
  );
  return Math.round(total * 100) / 100;
}

export function loadCart(storage = globalThis.localStorage) {
  try {
    return normalizeCart(storage?.getItem('carrito'));
  } catch {
    return [];
  }
}

export function saveCart(cart, storage = globalThis.localStorage) {
  storage?.setItem('carrito', JSON.stringify(normalizeCart(cart)));
}

export function clearStoredCart(storage = globalThis.localStorage) {
  storage?.removeItem('carrito');
}
