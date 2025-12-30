import {
    Controller,
    Get,
    Post,
    Body,
    Put,
    Param,
    Delete,
    UseGuards,
    ParseIntPipe,
    Patch,
    BadRequestException,
    Req
} from '@nestjs/common';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

import { CreateUserDto } from './dtos/create-user.dto';
import { UpdateUserDto } from './dtos/update-user.dto';
import { ForgotPasswordDto } from './dtos/forgot-password.dto';
import { ResetPasswordDto } from './dtos/reset-password.dto';
import { ChangePasswordDto } from './dtos/change-password.dto';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';
import { TipoAccion, ModuloSistema } from '../activity-logs/activity-log.entity';
import { PasswordValidationService } from './password-validation.service';
import { PasswordResetService } from './password-reset.service';

@Controller('users-legacy')
@UseGuards(JwtAuthGuard)
export class UserController {
    constructor(
        private readonly usersService: UsersService,
        private readonly logsService: ActivityLogsService,
        private readonly passwordValidationService: PasswordValidationService,
        private readonly passwordResetService: PasswordResetService
    ) { }

    // SOLO ADMIN puede crear usuarios
    @Post()
    @UseGuards(RolesGuard)
    @Roles('administrador')
    async create(@Body() createUserDto: CreateUserDto, @GetUser('userId') actorId: number, @Req() req: any) {
        const user = await this.usersService.create(createUserDto);
        try {
            await this.logsService.logAction({
                usuarioId: actorId,
                tipoAccion: TipoAccion.CREAR,
                accion: 'Creación de usuario',
                modulo: ModuloSistema.USUARIOS,
                recursoId: user.id,
                recursoTipo: 'User',
                detalles: `Creó usuario: ${user.nombre_usuario}`,
                ipAddress: req.ip,
                datosNuevos: { nombre_usuario: user.nombre_usuario, email: user.email, rol: user.rol }
            });
        } catch (error) {
            console.error('Failed to log action CREAR_USUARIO:', error);
        }
        return user;
    }

    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Get('dashboard-stats')
    @UseGuards(RolesGuard)
    @Roles('administrador')
    getDashboardStats() {
        return this.usersService.getDashboardStats();
    }

    @Get('profile')
    getProfile(@GetUser('userId') userId: number) {
        return this.usersService.findById(userId);
    }

    @Get('current')
    getCurrentUser(@GetUser() user: any) {
        return {
            message: 'Usuario autenticado',
            user,
        };
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.usersService.findById(id);
    }

    @Put(':id')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto,
        @GetUser('userId') actorId: number,
        @Req() req: any
    ) {
        const user = await this.usersService.update(id, updateUserDto, actorId, req.ip);
        return user;
    }

    // Eliminación permanente de la base de datos
    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles('administrador')
    async remove(@Param('id', ParseIntPipe) id: number, @GetUser('userId') actorId: number, @Req() req: any) {
        const user = await this.usersService.findById(id);
        const res = await this.usersService.permanentDelete(id);

        await this.logsService.logAction({
            usuarioId: actorId,
            tipoAccion: TipoAccion.ELIMINAR,
            accion: 'Eliminación de usuario',
            modulo: ModuloSistema.USUARIOS,
            recursoId: id,
            recursoTipo: 'User',
            detalles: `Eliminó permanentemente usuario: ${user.nombre_usuario} (ID: ${id})`,
            ipAddress: req.ip,
            datosAnteriores: { nombre_usuario: user.nombre_usuario, email: user.email }
        });

        return { message: 'Usuario eliminado permanentemente', deleted: true };
    }

    @Patch(':id/status')
    async changeStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body('estado') estado: 'activo' | 'inactivo',
        @GetUser('userId') actorId: number,
        @Req() req: any
    ) {
        if (!['activo', 'inactivo'].includes(estado)) {
            throw new BadRequestException('Estado inválido');
        }
        const res = await this.usersService.changeStatus(id, estado, actorId, req.ip);
        return res;
    }

    @Patch(':id/reset-password')
    async resetPassword(
        @Param('id', ParseIntPipe) id: number,
        @Body('password') password: string,
        @GetUser('userId') actorId: number,
        @Req() req: any
    ) {
        if (!password) {
            throw new BadRequestException('La contraseña es obligatoria');
        }

        const res = await this.usersService.resetPassword(id, password, actorId, req.ip);
        return res;
    }

    // ========================================
    // NUEVOS ENDPOINTS DE GESTIÓN DE CONTRASEÑAS
    // ========================================

    /**
     * POST /users/forgot-password
     * Solicitar reset de contraseña (público)
     */
    @Post('forgot-password')
    async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto, @Req() req: any) {
        try {
            const { token, expiresAt } = await this.passwordResetService.generateResetToken(
                forgotPasswordDto.email
            );

            // TODO: Aquí deberías enviar el email con el token
            // Por ahora, lo retornamos en desarrollo (REMOVER EN PRODUCCIÓN)
            const resetLink = `${req.protocol}://${req.get('host')}/reset-password?token=${token}`;

            // Log de solicitud
            await this.logsService.logAction({
                tipoAccion: TipoAccion.LEER,
                accion: 'Solicitud de reset de contraseña',
                modulo: ModuloSistema.AUTENTICACION,
                detalles: `Email: ${forgotPasswordDto.email}`,
                ipAddress: req.ip,
                metadata: { email: forgotPasswordDto.email }
            });

            return {
                message: 'Si el email existe, recibirás un correo con instrucciones',
                // SOLO PARA DESARROLLO - REMOVER EN PRODUCCIÓN
                devOnly: {
                    resetLink,
                    token,
                    expiresAt
                }
            };
        } catch (error) {
            // Por seguridad, siempre retornar el mismo mensaje
            return {
                message: 'Si el email existe, recibirás un correo con instrucciones'
            };
        }
    }

    /**
     * POST /users/reset-password
     * Resetear contraseña con token (público)
     */
    @Post('reset-password')
    async resetPasswordWithToken(@Body() resetPasswordDto: ResetPasswordDto, @Req() req: any) {
        await this.passwordResetService.resetPasswordWithToken(
            resetPasswordDto.token,
            resetPasswordDto.newPassword
        );

        // Log de reset exitoso
        await this.logsService.logAction({
            tipoAccion: TipoAccion.RESET_PASSWORD,
            accion: 'Contraseña reseteada con token',
            modulo: ModuloSistema.AUTENTICACION,
            ipAddress: req.ip,
            exitoso: true
        });

        return {
            message: 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña'
        };
    }

    /**
     * POST /users/change-password
     * Cambiar contraseña (usuario autenticado)
     */
    @Post('change-password')
    async changePassword(
        @Body() changePasswordDto: ChangePasswordDto,
        @GetUser('userId') userId: number,
        @Req() req: any
    ) {
        await this.passwordResetService.changePassword(
            userId,
            changePasswordDto.currentPassword,
            changePasswordDto.newPassword
        );

        // Log de cambio de contraseña
        await this.logsService.logAction({
            usuarioId: userId,
            tipoAccion: TipoAccion.CAMBIO_PERFIL,
            accion: 'Cambio de contraseña',
            modulo: ModuloSistema.USUARIOS,
            recursoId: userId,
            recursoTipo: 'User',
            detalles: 'Usuario cambió su propia contraseña',
            ipAddress: req.ip
        });

        return {
            message: 'Contraseña cambiada exitosamente'
        };
    }

    /**
     * POST /users/:id/generate-temporary-password
     * Generar contraseña temporal (SOLO ADMIN)
     */
    @Post(':id/generate-temporary-password')
    @UseGuards(RolesGuard)
    @Roles('administrador')
    async generateTemporaryPassword(
        @Param('id', ParseIntPipe) id: number,
        @GetUser('userId') actorId: number,
        @Req() req: any
    ) {
        const temporaryPassword = await this.passwordResetService.generateTemporaryPassword(id);

        const user = await this.usersService.findById(id);

        // Log de generación de contraseña temporal
        await this.logsService.logAction({
            usuarioId: actorId,
            tipoAccion: TipoAccion.RESET_PASSWORD,
            accion: 'Generación de contraseña temporal',
            modulo: ModuloSistema.USUARIOS,
            recursoId: id,
            recursoTipo: 'User',
            detalles: `Generó contraseña temporal para: ${user.nombre_usuario}`,
            ipAddress: req.ip
        });

        return {
            message: 'Contraseña temporal generada exitosamente',
            temporaryPassword,
            usuario: {
                id: user.id,
                nombre: user.nombre,
                email: user.email
            },
            nota: 'El usuario deberá cambiar esta contraseña en su primer inicio de sesión'
        };
    }

    /**
     * POST /users/:id/force-password-change
     * Forzar cambio de contraseña en próximo login (SOLO ADMIN)
     */
    @Post(':id/force-password-change')
    @UseGuards(RolesGuard)
    @Roles('administrador')
    async forcePasswordChange(
        @Param('id', ParseIntPipe) id: number,
        @GetUser('userId') actorId: number,
        @Req() req: any
    ) {
        await this.passwordResetService.forcePasswordChange(id);

        const user = await this.usersService.findById(id);

        // Log de forzar cambio
        await this.logsService.logAction({
            usuarioId: actorId,
            tipoAccion: TipoAccion.CAMBIO_PERFIL,
            accion: 'Forzar cambio de contraseña',
            modulo: ModuloSistema.USUARIOS,
            recursoId: id,
            recursoTipo: 'User',
            detalles: `Forzó cambio de contraseña para: ${user.nombre_usuario}`,
            ipAddress: req.ip
        });

        return {
            message: 'El usuario deberá cambiar su contraseña en el próximo inicio de sesión',
            usuario: {
                id: user.id,
                nombre: user.nombre,
                email: user.email
            }
        };
    }

    /**
     * GET /users/password-policies
     * Obtener políticas de contraseña (público)
     */
    @Get('password-policies')
    getPasswordPolicies() {
        return this.passwordValidationService.getPasswordPolicies();
    }

    /**
     * POST /users/validate-password
     * Validar fortaleza de contraseña (público)
     */
    @Post('validate-password')
    validatePassword(@Body('password') password: string) {
        if (!password) {
            throw new BadRequestException('La contraseña es obligatoria');
        }

        const result = this.passwordValidationService.validate(password);
        return {
            ...result,
            message: result.isValid
                ? 'La contraseña cumple con los requisitos de seguridad'
                : 'La contraseña no cumple con los requisitos de seguridad'
        };
    }
}
