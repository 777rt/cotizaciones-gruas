import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, Not } from 'typeorm';
import { SystemAlert, AlertType, TriggerSource } from './entities/system-alert.entity';
import { AlertConfig } from './entities/alert-config.entity';
import { CreateAlertDto } from './dto/create-alert.dto';
import { UpdateConfigDto } from './dto/update-config.dto';
import { EquipoMantenimiento, EstadoMantenimiento } from '../equipos/entities/equipo-mantenimiento.entity';
import { User } from '../users/user.entity';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
    constructor(
        @InjectRepository(SystemAlert)
        private alertsRepo: Repository<SystemAlert>,
        @InjectRepository(AlertConfig)
        private configRepo: Repository<AlertConfig>,
        @InjectRepository(EquipoMantenimiento)
        private maintenanceRepo: Repository<EquipoMantenimiento>,
        @InjectRepository(User)
        private userRepo: Repository<User>,
        private emailService: EmailService,
    ) { }

    async createAlert(dto: CreateAlertDto): Promise<SystemAlert> {
        const alert = this.alertsRepo.create(dto);
        const savedAlert = await this.alertsRepo.save(alert);

        // Enviar notificaciones por email
        await this.sendEmailNotifications(savedAlert);

        return savedAlert;
    }

    private async sendEmailNotifications(alert: SystemAlert): Promise<void> {
        // Para alertas de LOGIN, enviar solo a administradores con notificaciones activadas
        if (alert.triggerSource === TriggerSource.LOGIN) {
            // Buscar configuraciones de administradores para LOGIN
            const configs = await this.configRepo.find({
                where: {
                    triggerSource: TriggerSource.LOGIN,
                    emailEnabled: true,
                    frequency: 'immediate'
                }
            });

            for (const config of configs) {
                const user = await this.userRepo.findOne({
                    where: {
                        id: config.userId,
                        rol: 'administrador',
                        estado: 'activo'
                    }
                });

                if (user && user.email) {
                    console.log(`[NOTIFICATIONS] Enviando email de alerta de login a: ${user.email}`);
                    await this.emailService.sendAlertEmail(user.email, alert);
                }
            }
            return;
        }

        // Para otros tipos de alertas, usar el sistema de configuraciones normal
        const configs = await this.configRepo.find({
            where: {
                triggerSource: alert.triggerSource,
                emailEnabled: true
            }
        });

        for (const config of configs) {
            const user = await this.userRepo.findOne({ where: { id: config.userId } });
            if (user && user.email) {
                // Solo enviar si la frecuencia es 'immediate'
                if (config.frequency === 'immediate') {
                    await this.emailService.sendAlertEmail(user.email, alert);
                }
            }
        }
    }


    async getUnreadAlerts(limit = 10): Promise<SystemAlert[]> {
        return this.alertsRepo.find({
            where: { isRead: false },
            order: { createdAt: 'DESC' },
            take: limit,
        });
    }

    async getAllAlerts(): Promise<SystemAlert[]> {
        return this.alertsRepo.find({
            order: { createdAt: 'DESC' },
            take: 50,
        });
    }

    async markAsRead(id: number): Promise<void> {
        await this.alertsRepo.update(id, { isRead: true });
    }

    // Config
    async getConfig(userId: number): Promise<AlertConfig[]> {
        return this.configRepo.find({ where: { userId } });
    }

    async updateConfig(userId: number, dto: UpdateConfigDto): Promise<AlertConfig> {
        let config = await this.configRepo.findOne({
            where: { userId, triggerSource: dto.triggerSource }
        });

        if (!config) {
            config = this.configRepo.create({
                userId,
                ...dto
            });
        } else {
            this.configRepo.merge(config, dto);
        }

        return this.configRepo.save(config);
    }

    async checkTriggers(): Promise<void> {
        try {
            console.log('[NOTIFICATIONS] Iniciando verificación de triggers...');

            // 1. Check Maintenance
            const overdueMaintenance = await this.maintenanceRepo.find({
                where: {
                    estado: Not(EstadoMantenimiento.COMPLETADO),
                    fechaProgramada: LessThan(new Date().toISOString().split('T')[0]),
                },
                relations: ['equipo'],
            });

            console.log(`[NOTIFICATIONS] Encontrados ${overdueMaintenance.length} mantenimientos vencidos`);

            for (const m of overdueMaintenance) {
                // Check if alert already exists recently to avoid spam (simple check)
                const title = `Mantenimiento Vencido: ${m.titulo}`;
                const exists = await this.alertsRepo.findOne({
                    where: { title, isRead: false },
                });

                if (!exists) {
                    console.log(`[NOTIFICATIONS] Creando alerta para: ${title}`);
                    await this.createAlert({
                        type: AlertType.WARNING,
                        title,
                        message: `El mantenimiento para ${m.equipo?.nombre || 'Equipo'} venció el ${m.fechaProgramada}.`,
                        triggerSource: TriggerSource.LICENSE, // Using license/doc source loosely
                    });
                }
            }

            console.log('[NOTIFICATIONS] Verificación de triggers completada');
            // 2. Mock Security Trigger (Randomly trigger for demo if requested, else skip)
            // 3. Mock Transaction Volume (Skip for now)
        } catch (error) {
            console.error('[NOTIFICATIONS] Error en checkTriggers:', error);
            // No lanzar el error para evitar 500, solo registrarlo
        }
    }
}
