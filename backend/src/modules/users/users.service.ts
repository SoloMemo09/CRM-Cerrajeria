import { NotFoundError } from '../../shared/errors/app-error.js';
import { hashPassword } from '../../shared/security/password.js';
import type { CreateUserInput, UpdateUserInput, User, UsersRepository } from './users.types.js';

export class UsersService {
  constructor(
    private readonly repository: UsersRepository,
    private readonly bcryptRounds: number,
  ) {}

  list(): Promise<User[]> {
    return this.repository.findAll();
  }

  async create(input: CreateUserInput): Promise<User> {
    const passwordHash = await hashPassword(input.password, this.bcryptRounds);
    return this.repository.create({
      nombre: input.nombre,
      apellido: input.apellido,
      correo: input.correo,
      telefono: input.telefono,
      direccion: input.direccion,
      tipo_usuario: input.tipo_usuario,
      passwordHash,
    });
  }

  async update(idUsuario: number, input: UpdateUserInput): Promise<User> {
    const user = await this.repository.update(idUsuario, input);
    if (!user) throw new NotFoundError('Usuario no encontrado');
    return user;
  }

  async delete(idUsuario: number): Promise<void> {
    const deleted = await this.repository.delete(idUsuario);
    if (!deleted) throw new NotFoundError('Usuario no encontrado');
  }
}
