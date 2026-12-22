export function filterProductsByCategory(products, category) {
  if (!Array.isArray(products)) return [];
  const target = String(category ?? '')
    .trim()
    .toLowerCase();
  return products.filter(
    (product) =>
      String(product?.categoria ?? '')
        .trim()
        .toLowerCase() === target,
  );
}

export function searchProducts(products, query) {
  if (!Array.isArray(products)) return [];
  const text = String(query ?? '')
    .trim()
    .toLowerCase();
  if (!text) return [...products];

  return products.filter((product) => {
    const nombre = String(product?.nombre ?? '').toLowerCase();
    const descripcion = String(product?.descripcion ?? '').toLowerCase();
    return nombre.includes(text) || descripcion.includes(text);
  });
}
