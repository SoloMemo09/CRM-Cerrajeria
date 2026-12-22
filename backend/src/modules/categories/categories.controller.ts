import type { Request, Response } from 'express';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { CategoriesService } from './categories.service.js';

export class CategoriesController {
  constructor(private readonly service: CategoriesService) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.list());
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { nombre } = req.validated?.body as { nombre: string };
    const category = await this.service.create(nombre);
    res.status(201).json({
      exito: true,
      mensaje: 'Categoría creada correctamente',
      ...category,
    });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const idCategoria = parseIdParam(req.params.id, 'id de categoría');
    const { nombre } = req.validated?.body as { nombre: string };
    const category = await this.service.update(idCategoria, nombre);
    res.json({
      exito: true,
      mensaje: 'Categoría actualizada correctamente',
      ...category,
    });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const idCategoria = parseIdParam(req.params.id, 'id de categoría');
    await this.service.delete(idCategoria);
    res.json({ exito: true, mensaje: 'Categoría eliminada correctamente' });
  };
}
