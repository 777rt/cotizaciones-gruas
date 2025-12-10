import { IsEnum, IsNotEmpty } from 'class-validator';
import { EstadoMovimiento } from '../entities/movimiento-equipo.entity';

export class UpdateMovimientoEstadoDto {
    @IsEnum(EstadoMovimiento)
    @IsNotEmpty()
    nuevoEstado: EstadoMovimiento;
}
