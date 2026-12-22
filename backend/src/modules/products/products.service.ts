import { NotFoundError } from '../../shared/errors/app-error.js';
import type { Product, ProductInput, ProductRepository } from './products.types.js';

export class ProductsService {
  constructor(private readonly repository: ProductRepository) {}

  list(): Promise<Product[]> {
    return this.repository.findAll();
  }

  create(input: ProductInput): Promise<Product> {
    return this.repository.create(input);
  }

  async update(idProducto: number, input: ProductInput): Promise<Product> {
    const product = await this.repository.update(idProducto, input);
    if (!product) throw new NotFoundError('Producto no encontrado');
    return product;
  }

  async delete(idProducto: number): Promise<void> {
    const deleted = await this.repository.delete(idProducto);
    if (!deleted) throw new NotFoundError('Producto no encontrado');
  }
}
