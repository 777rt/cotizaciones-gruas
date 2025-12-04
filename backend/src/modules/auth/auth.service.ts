import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { LoginResponse } from './interfaces/login-response.interface';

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
  ) {}

  async login(email: string, password: string): Promise<LoginResponse> {
    // 1) Normalizar entradas para evitar falsos negativos en comparación
    const normEmail = (email ?? '').toString().trim().toLowerCase();
    let normPwd = (password ?? '').toString();
    try {
      // Algunos runtimes podrían no exponer String.prototype.normalize
      // @ts-ignore
      normPwd = (normPwd as any).normalize();
    } catch {}
    normPwd = normPwd.trim();

    console.log(`[AUTH] Login intento: email=${normEmail}`);

    // 2) Buscar usuario por email normalizado
    const user = await this.usersService.findByEmail(normEmail);

    if (!user) {
      console.warn('[AUTH] Usuario no encontrado');
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 3) Validar que exista password en DB
    if (!user.password) {
      console.warn('[AUTH] Usuario sin contraseña configurada');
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
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // 6) Validar estado del usuario
    if (user.estado !== 'activo') {
      console.warn(`[AUTH] Usuario inactivo: estado=${user.estado}`);
      throw new UnauthorizedException('Usuario inactivo');
    }

    // 7) Generar y devolver token JWT
    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.rol,
      nombre_usuario: user.nombre_usuario,
    };

    const token = this.jwtService.sign(payload);
    console.log(`[AUTH] Login OK: userId=${user.id}`);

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
    };
  }
}
