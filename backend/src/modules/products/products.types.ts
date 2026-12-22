export interface Product {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  cantidad_stock: number;
  id_categoria: number;
  id_proveedor: number;
  categoria: string;
  proveedor: string;
}

export interface ProductInput {
  nombre: string;
  descripcion: string;
  precio: number;
  cantidad_stock: number;
  id_categoria: number;
  id_proveedor: number;
}

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(idProducto: number): Promise<Product | null>;
  create(input: ProductInput): Promise<Product>;
  update(idProducto: number, input: ProductInput): Promise<Product | null>;
  delete(idProducto: number): Promise<boolean>;
}
