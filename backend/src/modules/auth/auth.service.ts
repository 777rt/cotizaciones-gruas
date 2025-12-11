import { Injectable, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { LoginResponse } from './interfaces/login-response.interface';
import { NotificationsService } from '../notifications/notifications.service';
import { AlertType, TriggerSource } from '../notifications/entities/system-alert.entity';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { PasswordResetService } from '../users/password-reset.service';

/*
  Mejoras aplicadas para resolver 401 en /auth/login y robustecer la autenticación

  - Normalización de entradas:
    * email: toLowerCase() + trim() => evita problemas por mayúsculas/espacios al buscar en DB
    * password: normalize() + trim() => elimina espacios invisibles/CRLF que provocan falsos negativos en bcrypt

  - Saneado del hash almacenado:
    * Remueve CR/LF y espacios (replace(/\r?\n/g, '').trim()) => algunos clientes pegan el hash con saltos de línea
    * Compatibilidad de prefijo $2y$ -> $2b$ => permite validar hashes generados por otras implementaciones de bcrypt

  - Logs de diagnóstico:
    * Permiten identificar con precisión si el 401 es por: usuario no encontrado, sin contraseña, contraseña
      inválida o usuario inactivo. No exponen datos sensibles (no se loguea la contraseña).

  Nota importante sobre datos en DB:
  * Los hashes bcrypt válidos tienen 60 caracteres y comienzan con "$2b$" (o "$2y$" en algunas libs).
  * Se detectó un caso real con un hash contaminado (por ejemplo, comenzando con '<' y len=62), lo cual hacía fallar
    siempre bcrypt.compare. El saneo ayuda, pero lo ideal es que en DB siempre se almacenen hashes correctos.
*/
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly notificationsService: NotificationsService,
    @Inject(forwardRef(() => ActivityLogsService))
    private readonly activityLogsService: ActivityLogsService,
    @Inject(forwardRef(() => PasswordResetService))
    private readonly passwordResetService: PasswordResetService
  ) { }

  async login(email: string, password: string, ipAddress?: string, userAgent?: string): Promise<LoginResponse> {
    // 1) Normalizar entradas para evitar falsos negativos en comparación
    const normEmail = (email ?? '').toString().trim().toLowerCase();
    let normPwd = (password ?? '').toString();
    try {
      // Algunos runtimes podrían no exponer String.prototype.normalize
      // @ts-ignore
      normPwd = (normPwd as any).normalize();
    } catch { }
    normPwd = normPwd.trim();

    console.log(`[AUTH] Login intento: email=${normEmail}`);

    // 2) Buscar usuario por email normalizado
    const user = await this.usersService.findByEmail(normEmail);

    if (!user) {
      console.warn('[AUTH] Usuario no encontrado');

      // Registrar intento fallido en logs de auditoría
      await this.activityLogsService.logFailedLogin(normEmail, ipAddress, 'Usuario no encontrado');

      // Crear alerta de intento de login con email inexistente
      await this.notificationsService.createAlert({
        type: AlertType.WARNING,
        title: '⚠️ Intento de Login con Email Inexistente',
        message: `Se intentó acceder con el email "${normEmail}" que no existe en el sistema. Posible intento de acceso no autorizado.`,
        triggerSource: TriggerSource.LOGIN
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 2.5) Verificar si la cuenta está bloqueada
    const isLocked = await this.passwordResetService.isUserLocked(user.id);
    if (isLocked) {
      console.warn(`[AUTH] Cuenta bloqueada: userId=${user.id}`);
      await this.activityLogsService.logFailedLogin(normEmail, ipAddress, 'Cuenta bloqueada por múltiples intentos fallidos');

      const minutosRestantes = user.bloqueadoHasta
        ? Math.ceil((user.bloqueadoHasta.getTime() - Date.now()) / 60000)
        : 30;

      throw new UnauthorizedException(
        `Cuenta temporalmente bloqueada por seguridad. Intenta nuevamente en ${minutosRestantes} minutos`
      );
    }

    // 3) Validar que exista password en DB
    if (!user.password) {
      console.warn('[AUTH] Usuario sin contraseña configurada');
      await this.activityLogsService.logFailedLogin(normEmail, ipAddress, 'Usuario sin contraseña configurada');
      throw new UnauthorizedException('Usuario sin contraseña configurada');
    }

    // 4) Saneado del hash almacenado en DB (remover CR/LF/espacios, compatibilidad de prefijo)
    let storedHash = (user.password || '').toString();
    // Elimina CR/LF que podrían romper la comparación
    storedHash = storedHash.replace(/\r?\n/g, '').trim();
    // Compatibilidad con $2y$ (p. ej., hashes generados en PHP)
    if (storedHash.startsWith('$2y$')) {
      storedHash = '$2b$' + storedHash.slice(4);
    }

    // 5) Comparación segura con bcrypt usando entradas y hash saneados
    const isValid = storedHash && normPwd ? bcrypt.compareSync(normPwd, storedHash) : false;
    if (!isValid) {
      console.warn('[AUTH] Contraseña inválida');

      // Registrar intento fallido
      await this.passwordResetService.registerFailedAttempt(user.id);

      // Registrar intento fallido en logs de auditoría
      await this.activityLogsService.logFailedLogin(normEmail, ipAddress, 'Contraseña incorrecta');

      // Crear alerta de contraseña incorrecta
      await this.notificationsService.createAlert({
        type: AlertType.CRITICAL,
        title: '🚨 Intento de Login Fallido - Contraseña Incorrecta',
        message: `El usuario "${user.nombre_usuario}" (${user.email}) intentó iniciar sesión con una contraseña incorrecta. Si no fuiste tú, tu cuenta podría estar comprometida.`,
        triggerSource: TriggerSource.LOGIN
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 6) Validar estado del usuario
    if (user.estado !== 'activo') {
      console.warn(`[AUTH] Usuario inactivo: estado=${user.estado}`);

      // Registrar intento fallido en logs de auditoría
      await this.activityLogsService.logFailedLogin(normEmail, ipAddress, `Usuario en estado: ${user.estado}`);

      // Crear alerta de intento de acceso con cuenta inactiva
      await this.notificationsService.createAlert({
        type: AlertType.WARNING,
        title: '⚠️ Intento de Acceso con Cuenta Inactiva',
        message: `El usuario "${user.nombre_usuario}" (${user.email}) intentó acceder pero su cuenta está en estado "${user.estado}". Verifica si necesita ser reactivada.`,
        triggerSource: TriggerSource.LOGIN
      });
      throw new UnauthorizedException('Usuario inactivo');
    }

    // 7) Generar y devolver token JWT and update last login
    await this.usersService.updateLastLogin(user.id);

    // Resetear intentos fallidos después de login exitoso
    await this.passwordResetService.resetFailedAttempts(user.id);

    // Registrar login exitoso en logs de auditoría
    await this.activityLogsService.logLogin(user.id, ipAddress, userAgent);

    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.rol,
      nombre_usuario: user.nombre_usuario,
    };

    const token = this.jwtService.sign(payload);
    console.log(`[AUTH] Login OK: userId=${user.id}`);

    // Verificar si debe cambiar contraseña
    const mustChangePassword = user.debeCambiarPassword || user.esPasswordTemporal;

    return {
      access_token: token,
      token_type: 'Bearer',
      usuario: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        nombre_usuario: user.nombre_usuario,
        rol: user.rol,
        foto_perfil: user.foto_perfil,
      },
      mustChangePassword, // Indicar al frontend si debe cambiar contraseña
      passwordChangeReason: mustChangePassword
        ? (user.esPasswordTemporal ? 'Contraseña temporal' : 'Cambio obligatorio')
        : undefined
    };
  }

  /**
   * Registrar logout de usuario
   */
  async logout(usuarioId: number, ipAddress?: string): Promise<void> {
    await this.activityLogsService.logLogout(usuarioId, ipAddress);
  }
}
