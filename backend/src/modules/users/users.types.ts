import type { UserRole } from '../../shared/types/roles.js';

export interface User {
  id_usuario: number;
  nombre: string;
  apellido: string | null;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: UserRole;
}

export interface CreateUserInput {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  direccion: string;
  tipo_usuario: UserRole;
  password: string;
}

export interface UpdateUserInput {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  direccion: string;
  tipo_usuario: UserRole;
}

export interface CreateUserRecord extends Omit<CreateUserInput, 'password'> {
  passwordHash: string;
}

export interface UsersRepository {
  findAll(): Promise<User[]>;
  findById(idUsuario: number): Promise<User | null>;
  create(input: CreateUserRecord): Promise<User>;
  update(idUsuario: number, input: UpdateUserInput): Promise<User | null>;
  delete(idUsuario: number): Promise<boolean>;
}
