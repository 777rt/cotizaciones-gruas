import { ApiProperty } from '@nestjs/swagger';

export class ActiveUsersDto {
    @ApiProperty({ example: 5, description: 'Usuarios activos hoy' })
    daily: number;

    @ApiProperty({ example: 15, description: 'Usuarios activos esta semana' })
    weekly: number;

    @ApiProperty({ example: 30, description: 'Usuarios activos este mes' })
    monthly: number;
}

export class NewVsRecurringDto {
    @ApiProperty({ example: 10, description: 'Usuarios nuevos (último mes)' })
    new: number;

    @ApiProperty({ example: 40, description: 'Usuarios recurrentes' })
    recurring: number;
}

export class TrendDataDto {
    @ApiProperty({ example: 'Enero', description: 'Mes' })
    month: string;

    @ApiProperty({ example: 5, description: 'Cantidad de usuarios' })
    count: number;
}

export class DashboardStatsDto {
    @ApiProperty({ example: 50, description: 'Total de usuarios registrados' })
    totalUsers: number;

    @ApiProperty({ type: ActiveUsersDto, description: 'Usuarios activos por período' })
    activeUsers: ActiveUsersDto;

    @ApiProperty({ example: 15.5, description: 'Tasa de crecimiento (%)' })
    growthRate: number;

    @ApiProperty({ type: NewVsRecurringDto, description: 'Usuarios nuevos vs recurrentes' })
    newVsRecurring: NewVsRecurringDto;

    @ApiProperty({ type: [TrendDataDto], description: 'Datos de tendencia (últimos 6 meses)' })
    trendData: TrendDataDto[];
}
