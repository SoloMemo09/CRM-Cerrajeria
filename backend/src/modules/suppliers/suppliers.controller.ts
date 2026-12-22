import type { Request, Response } from 'express';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { SupplierInput } from './suppliers.types.js';
import type { SuppliersService } from './suppliers.service.js';

export class SuppliersController {
  constructor(private readonly service: SuppliersService) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.list());
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as SupplierInput;
    const supplier = await this.service.create(input);
    res.status(201).json({
      exito: true,
      mensaje: 'Proveedor creado correctamente',
      ...supplier,
    });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const idProveedor = parseIdParam(req.params.id, 'id de proveedor');
    const input = req.validated?.body as SupplierInput;
    const supplier = await this.service.update(idProveedor, input);
    res.json({
      exito: true,
      mensaje: 'Proveedor actualizado correctamente',
      ...supplier,
    });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const idProveedor = parseIdParam(req.params.id, 'id de proveedor');
    await this.service.delete(idProveedor);
    res.json({ exito: true, mensaje: 'Proveedor eliminado correctamente' });
  };
}
