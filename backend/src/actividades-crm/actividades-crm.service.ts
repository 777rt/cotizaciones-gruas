import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, Between } from 'typeorm';
import { google } from 'googleapis';
import { ActividadCRM } from './entities/actividad-crm.entity';
import { RecordatorioAutomatico } from './entities/recordatorio-automatico.entity';
import { CreateActividadCrmDto } from './dto/create-actividad-crm.dto';
import { UpdateActividadCrmDto } from './dto/update-actividad-crm.dto';

@Injectable()
export class ActividadesCrmService {
    constructor(
        @InjectRepository(ActividadCRM)
        private actividadesRepository: Repository<ActividadCRM>,
        @InjectRepository(RecordatorioAutomatico)
        private recordatoriosRepository: Repository<RecordatorioAutomatico>,
    ) { }

    // ========== CRUD ACTIVIDADES ==========

    async create(createDto: CreateActividadCrmDto): Promise<ActividadCRM> {
        const actividad = this.actividadesRepository.create({
            ...createDto,
            fechaProgramada: new Date(createDto.fechaProgramada),
        });

        const saved = await this.actividadesRepository.save(actividad);

        // TODO: Sincronizar con Google/Outlook si se solicitó
        // if (createDto.sincronizarGoogle) await this.sincronizarConGoogle(saved.id);
        // if (createDto.sincronizarOutlook) await this.sincronizarConOutlook(saved.id);

        return saved;
    }

    async findAll(): Promise<ActividadCRM[]> {
        return this.actividadesRepository.find({
            relations: ['cotizacion', 'cliente', 'equipo'],
            order: { fechaProgramada: 'ASC' }
        });
    }

    async findOne(id: number): Promise<ActividadCRM> {
        const actividad = await this.actividadesRepository.findOne({
            where: { id },
            relations: ['cotizacion', 'cliente', 'equipo']
        });

        if (!actividad) {
            throw new NotFoundException(`Actividad CRM #${id} no encontrada`);
        }

        return actividad;
    }

    async update(id: number, updateDto: UpdateActividadCrmDto): Promise<ActividadCRM> {
        const actividad = await this.findOne(id);

        Object.assign(actividad, updateDto);

        if (updateDto.fechaProgramada) {
            actividad.fechaProgramada = new Date(updateDto.fechaProgramada);
        }

        if (updateDto.fechaRealizada) {
            actividad.fechaRealizada = new Date(updateDto.fechaRealizada);
        }

        return this.actividadesRepository.save(actividad);
    }

    async remove(id: number): Promise<void> {
        const actividad = await this.findOne(id);
        await this.actividadesRepository.remove(actividad);
    }

    async completar(id: number, resultado?: any): Promise<ActividadCRM> {
        const actividad = await this.findOne(id);

        actividad.estado = 'completada';
        actividad.fechaRealizada = new Date();

        if (resultado) {
            actividad.resultadoVisita = resultado;
        }

        return this.actividadesRepository.save(actividad);
    }

    // ========== RECORDATORIOS ==========

    async findAllRecordatorios(): Promise<RecordatorioAutomatico[]> {
        return this.recordatoriosRepository.find({
            where: { leido: false },
            relations: ['cotizacion', 'equipo'],
            order: { fechaRecordatorio: 'ASC' }
        });
    }

    async marcarRecordatorioLeido(id: number): Promise<RecordatorioAutomatico> {
        const recordatorio = await this.recordatoriosRepository.findOne({
            where: { id }
        });

        if (!recordatorio) {
            throw new NotFoundException(`Recordatorio #${id} no encontrado`);
        }

        recordatorio.leido = true;
        recordatorio.fechaLeido = new Date();

        return this.recordatoriosRepository.save(recordatorio);
    }

    // ========== FILTROS ==========

    async getActividadesHoy(): Promise<ActividadCRM[]> {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);

        return this.actividadesRepository.find({
            where: {
                fechaProgramada: Between(hoy, manana),
                estado: 'pendiente'
            },
            relations: ['cotizacion', 'cliente', 'equipo'],
            order: { fechaProgramada: 'ASC' }
        });
    }

    async getActividadesPendientes(): Promise<ActividadCRM[]> {
        return this.actividadesRepository.find({
            where: [
                { estado: 'pendiente' },
                { estado: 'vencida' }
            ],
            relations: ['cotizacion', 'cliente', 'equipo'],
            order: { fechaProgramada: 'ASC' }
        });
    }

    async getRecordatoriosNoLeidos(): Promise<RecordatorioAutomatico[]> {
        return this.recordatoriosRepository.find({
            where: { leido: false },
            relations: ['cotizacion', 'equipo'],
            order: { prioridad: 'DESC', fechaRecordatorio: 'ASC' }
        });
    }

    // ========== SINCRONIZACIÓN GOOGLE ==========

    async googleLogin(req: any) {
        if (!req.user) {
            return 'No user from google';
        }

        const user = req.user;
        // Aquí podríamos guardar el accessToken en la BD asociado al usuario
        // user.accessToken 

        return `
            <html>
                <head>
                    <title>Autenticación Exitosa</title>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center; padding-top: 50px; background-color: #f0f2f5; }
                        .card { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); display: inline-block; }
                        h1 { color: #28a745; margin-bottom: 20px; }
                        p { color: #666; font-size: 18px; }
                        .loader { border: 4px solid #f3f3f3; border-top: 4px solid #3498db; border-radius: 50%; width: 30px; height: 30px; animation: spin 1s linear infinite; margin: 20px auto; }
                        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h1>✅ Conexión Exitosa</h1>
                        <p>Has conectado Google Calendar correctamente.</p>
                        <p>Esta ventana se cerrará automáticamente...</p>
                        <div class="loader"></div>
                    </div>
                    <script>
                        // Enviar mensaje a la ventana principal
                        if (window.opener) {
                            window.opener.postMessage({ type: 'GOOGLE_AUTH_SUCCESS', token: '${user.accessToken}' }, '*');
                        }
                        // Cerrar ventana después de 2.5 segundos
                        setTimeout(() => {
                            window.close();
                        }, 2500);
                    </script>
                </body>
            </html>
        `;
    }

    async outlookLogin(req: any) {
        if (!req.user) {
            return 'No user from outlook';
        }

        const user = req.user;
        // user.accessToken está disponible aquí

        return `
            <html>
                <head>
                    <title>Autenticación Exitosa con Outlook</title>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center; padding-top: 50px; background-color: #f0f2f5; }
                        .card { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); display: inline-block; }
                        h1 { color: #0078d4; margin-bottom: 20px; } /* Azul Outlook */
                        p { color: #666; font-size: 18px; }
                        .loader { border: 4px solid #f3f3f3; border-top: 4px solid #0078d4; border-radius: 50%; width: 30px; height: 30px; animation: spin 1s linear infinite; margin: 20px auto; }
                        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <h1>✅ Conexión Outlook Exitosa</h1>
                        <p>Has conectado Microsoft Outlook correctamente.</p>
                        <p>Esta ventana se cerrará automáticamente...</p>
                        <div class="loader"></div>
                    </div>
                    <script>
                        if (window.opener) {
                            window.opener.postMessage({ type: 'OUTLOOK_AUTH_SUCCESS', token: '${user.accessToken}' }, '*');
                        }
                        setTimeout(() => {
                            window.close();
                        }, 2500);
                    </script>
                </body>
            </html>
        `;
    }

    // Método para sincronizar una actividad local hacia Google Calendar
    async crearEventoGoogle(user: any, actividad: ActividadCRM) {
        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({ access_token: user.accessToken });
        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

        const event = {
            summary: actividad.titulo,
            description: actividad.descripcion,
            start: {
                dateTime: actividad.fechaProgramada.toISOString(),
                timeZone: 'America/Santiago', // Ajustable
            },
            end: {
                dateTime: new Date(new Date(actividad.fechaProgramada).getTime() + (actividad.duracionEstimada * 60000)).toISOString(),
                timeZone: 'America/Santiago',
            },
            location: actividad.ubicacion
        };

        try {
            const res = await calendar.events.insert({
                calendarId: 'primary',
                requestBody: event,
            });
            console.log('✅ Evento creado en Google:', res.data.htmlLink);

            // Actualizar actividad local con ID externo
            actividad.googleCalendarEventId = res.data.id;
            actividad.sincronizado = true;
            actividad.ultimaSincronizacion = new Date();
            await this.actividadesRepository.save(actividad);

            return res.data;
        } catch (error) {
            console.error('Error creando evento en Google', error);
            throw error;
        }
    }

    async sincronizarConGoogle(id: number, accessToken: string) {
        const actividad = await this.findOne(id);
        if (!accessToken) {
            throw new Error('Token de acceso no proporcionado');
        }

        // Simular objeto usuario con los datos necesarios para googleapis
        const userMock = { accessToken };

        return this.crearEventoGoogle(userMock, actividad);
    }

    async sincronizarConOutlook(actividadId: number): Promise<void> {
        // TODO: Implementar sincronización real con Microsoft Graph API
        const actividad = await this.findOne(actividadId);
        actividad.sincronizado = true;
        actividad.ultimaSincronizacion = new Date();
        actividad.outlookEventId = `outlook_${Date.now()}`;
        await this.actividadesRepository.save(actividad);
    }

    async sincronizarTodas(proveedor: 'google' | 'outlook'): Promise<void> {
        const actividades = await this.findAll();

        for (const actividad of actividades) {
            if (proveedor === 'google' && !actividad.googleCalendarEventId) {
                // Requiere token almacenado en BD, no implementado en esta versión stateless
                // await this.sincronizarConGoogle(actividad.id, 'TOKEN_PENDIENTE');
            } else if (proveedor === 'outlook' && !actividad.outlookEventId) {
                await this.sincronizarConOutlook(actividad.id);
            }
        }
    }
}
