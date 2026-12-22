import type { Request, Response } from 'express';
import type { AuthService } from './auth.service.js';
import type { LoginInput, LogoutInput, RefreshInput, RegisterInput } from './auth.types.js';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as RegisterInput;
    const result = await this.service.register(input);
    res.status(201).json({
      exito: true,
      mensaje: 'Usuario registrado correctamente',
      usuario: result.usuario,
    });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as LoginInput;
    const result = await this.service.login(input);
    res.json({ exito: true, ...result });
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as RefreshInput;
    const result = await this.service.refresh(input);
    res.json({ exito: true, ...result });
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    const input = req.validated?.body as LogoutInput;
    await this.service.logout(input);
    res.json({ exito: true, mensaje: 'Sesión cerrada correctamente' });
  };
}
