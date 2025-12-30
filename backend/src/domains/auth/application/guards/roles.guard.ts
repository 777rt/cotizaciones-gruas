import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../../users/application/dto/create-user.dto';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[] | string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        // El usuario ya debe estar inyectado por JwtAuthGuard previo
        if (!user || !user.rol) {
            return false;
        }

        // Soportar tanto enum UserRole como strings para compatibilidad
        return requiredRoles.some(role =>
            typeof role === 'string' ? role === user.rol : role === user.rol
        );
    }
}
