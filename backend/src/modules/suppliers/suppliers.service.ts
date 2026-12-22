import { NotFoundError } from '../../shared/errors/app-error.js';
import type { Supplier, SupplierInput, SupplierRepository } from './suppliers.types.js';

export class SuppliersService {
  constructor(private readonly repository: SupplierRepository) {}

  list(): Promise<Supplier[]> {
    return this.repository.findAll();
  }

  create(input: SupplierInput): Promise<Supplier> {
    return this.repository.create(input);
  }

  async update(idProveedor: number, input: SupplierInput): Promise<Supplier> {
    const supplier = await this.repository.update(idProveedor, input);
    if (!supplier) throw new NotFoundError('Proveedor no encontrado');
    return supplier;
  }

  async delete(idProveedor: number): Promise<void> {
    const deleted = await this.repository.delete(idProveedor);
    if (!deleted) throw new NotFoundError('Proveedor no encontrado');
  }
}
