export interface Supplier {
  id_proveedor: number;
  nombre: string;
  correo: string;
  telefono: string;
}

export interface SupplierInput {
  nombre: string;
  correo: string;
  telefono: string;
}

export interface SupplierRepository {
  findAll(): Promise<Supplier[]>;
  findById(idProveedor: number): Promise<Supplier | null>;
  create(input: SupplierInput): Promise<Supplier>;
  update(idProveedor: number, input: SupplierInput): Promise<Supplier | null>;
  delete(idProveedor: number): Promise<boolean>;
}
