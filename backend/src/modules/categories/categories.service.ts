import { NotFoundError } from '../../shared/errors/app-error.js';
import type { Category, CategoryRepository } from './categories.types.js';

export class CategoriesService {
  constructor(private readonly repository: CategoryRepository) {}

  list(): Promise<Category[]> {
    return this.repository.findAll();
  }

  create(nombre: string): Promise<Category> {
    return this.repository.create(nombre);
  }

  async update(idCategoria: number, nombre: string): Promise<Category> {
    const category = await this.repository.update(idCategoria, nombre);
    if (!category) throw new NotFoundError('Categoría no encontrada');
    return category;
  }

  async delete(idCategoria: number): Promise<void> {
    const deleted = await this.repository.delete(idCategoria);
    if (!deleted) throw new NotFoundError('Categoría no encontrada');
  }
}
