import type { Request, Response } from 'express';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { ProductInput } from './products.types.js';
import type { ProductsService } from './products.service.js';

export class ProductsController {
  constructor(private readonly service: ProductsService) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.list());
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as ProductInput;
    const product = await this.service.create(input);
    res.status(201).json({
      exito: true,
      mensaje: 'Producto creado correctamente',
      ...product,
    });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const idProducto = parseIdParam(req.params.id, 'id de producto');
    const input = req.validated?.body as ProductInput;
    const product = await this.service.update(idProducto, input);
    res.json({
      exito: true,
      mensaje: 'Producto actualizado correctamente',
      ...product,
    });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const idProducto = parseIdParam(req.params.id, 'id de producto');
    await this.service.delete(idProducto);
    res.json({ exito: true, mensaje: 'Producto eliminado correctamente' });
  };
}
