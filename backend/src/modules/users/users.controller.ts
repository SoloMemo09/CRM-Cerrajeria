import type { Request, Response } from 'express';
import { parseIdParam } from '../../shared/utils/parse-id.js';
import type { CreateUserInput, UpdateUserInput } from './users.types.js';
import type { UsersService } from './users.service.js';

export class UsersController {
  constructor(private readonly service: UsersService) {}

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.list());
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as CreateUserInput;
    const user = await this.service.create(input);
    res.status(201).json({
      exito: true,
      mensaje: 'Usuario registrado correctamente',
      ...user,
    });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const idUsuario = parseIdParam(req.params.id, 'id de usuario');
    const input = req.validated?.body as UpdateUserInput;
    const user = await this.service.update(idUsuario, input);
    res.json({ exito: true, mensaje: 'Usuario actualizado correctamente', ...user });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    const idUsuario = parseIdParam(req.params.id, 'id de usuario');
    await this.service.delete(idUsuario);
    res.json({ exito: true, mensaje: 'Usuario eliminado correctamente' });
  };
}
