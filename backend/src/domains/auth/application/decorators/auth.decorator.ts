import { applyDecorators, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from './roles.decorator';
import { UserRole } from '../../../users/application/dto/create-user.dto';
import { ApiBearerAuth, ApiUnauthorizedResponse, ApiForbiddenResponse } from '@nestjs/swagger';

export function Auth(...roles: UserRole[]) {
    return applyDecorators(
        UseGuards(JwtAuthGuard, RolesGuard),
        Roles(...roles),
        ApiBearerAuth('JWT-auth'),
        ApiUnauthorizedResponse({ description: 'No autorizado' }),
        ApiForbiddenResponse({ description: 'Prohibido: Roles insuficientes' }),
    );
}
