import type { AuthConfig } from '../../config/auth.js';
import { UnauthorizedError } from '../../shared/errors/app-error.js';
import { hashPassword, verifyPassword } from '../../shared/security/password.js';
import { JwtTokenService } from '../../shared/security/tokens.js';
import type { AuthenticatedUser } from '../../shared/types/auth.js';
import { hashRefreshToken } from './auth.repository.js';
import type {
  AuthRepository,
  AuthTokens,
  AuthUserRecord,
  LoginInput,
  LogoutInput,
  PublicUser,
  RefreshInput,
  RegisterInput,
} from './auth.types.js';

function toPublicUser(user: AuthUserRecord): PublicUser {
  return {
    id_usuario: user.id_usuario,
    nombre: user.nombre,
    apellido: user.apellido,
    correo: user.correo,
    telefono: user.telefono,
    direccion: user.direccion,
    tipo_usuario: user.tipo_usuario,
  };
}

export class AuthService {
  private readonly tokenService: JwtTokenService;

  constructor(
    private readonly repository: AuthRepository,
    private readonly config: AuthConfig,
  ) {
    this.tokenService = new JwtTokenService(config);
  }

  async register(input: RegisterInput): Promise<{ usuario: PublicUser }> {
    const passwordHash = await hashPassword(input.contrasena, this.config.bcryptRounds);
    const usuario = await this.repository.createUser({
      nombre: input.nombre,
      correo: input.correo,
      passwordHash,
      tipoUsuario: 'Cliente',
    });
    return { usuario };
  }

  async login(input: LoginInput): Promise<{ usuario: PublicUser; tokens: AuthTokens }> {
    const user = await this.repository.findUserByEmail(input.correo);
    if (!user || !user.activo) {
      throw new UnauthorizedError('Correo o contraseña incorrectos');
    }

    const validPassword = await verifyPassword(input.contrasena, user.password_hash);
    if (!validPassword) {
      throw new UnauthorizedError('Correo o contraseña incorrectos');
    }

    return this.issueSession(user);
  }

  async refresh(input: RefreshInput): Promise<{ usuario: PublicUser; tokens: AuthTokens }> {
    const payload = this.tokenService.verifyRefreshToken(input.refreshToken);
    const tokenHash = hashRefreshToken(input.refreshToken);
    const stored = await this.repository.findRefreshToken(tokenHash);
    if (
      !stored ||
      stored.id_usuario !== payload.id_usuario ||
      stored.revocado_en !== null ||
      new Date(stored.expira_en).getTime() <= Date.now()
    ) {
      throw new UnauthorizedError('Sesión expirada o inválida');
    }

    const user = await this.repository.findUserById(payload.id_usuario);
    if (!user || !user.activo) {
      throw new UnauthorizedError('Sesión expirada o inválida');
    }

    await this.repository.revokeRefreshToken(tokenHash);
    return this.issueSession(user);
  }

  async logout(input: LogoutInput): Promise<void> {
    this.tokenService.verifyRefreshToken(input.refreshToken);
    await this.repository.revokeRefreshToken(hashRefreshToken(input.refreshToken));
  }

  verifyAccessToken(token: string): AuthenticatedUser {
    return this.tokenService.verifyAccessToken(token);
  }

  private async issueSession(
    user: AuthUserRecord,
  ): Promise<{ usuario: PublicUser; tokens: AuthTokens }> {
    const accessToken = this.tokenService.signAccessToken({
      id_usuario: user.id_usuario,
      tipo_usuario: user.tipo_usuario,
    });
    const refreshToken = this.tokenService.signRefreshToken(user.id_usuario);
    const expiresAt = new Date(Date.now() + this.config.refreshTtlSeconds * 1000);

    await this.repository.saveRefreshToken({
      idUsuario: user.id_usuario,
      tokenHash: hashRefreshToken(refreshToken),
      expiresAt,
    });

    return { usuario: toPublicUser(user), tokens: { accessToken, refreshToken } };
  }
}
