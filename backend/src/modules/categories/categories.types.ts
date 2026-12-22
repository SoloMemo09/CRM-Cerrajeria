export interface Category {
  id_categoria: number;
  nombre: string;
}

export interface CategoryRepository {
  findAll(): Promise<Category[]>;
  findById(idCategoria: number): Promise<Category | null>;
  create(nombre: string): Promise<Category>;
  update(idCategoria: number, nombre: string): Promise<Category | null>;
  delete(idCategoria: number): Promise<boolean>;
}
