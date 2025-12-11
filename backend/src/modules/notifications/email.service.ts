import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { SystemAlert, AlertType } from '../notifications/entities/system-alert.entity';

@Injectable()
export class EmailService {
    private transporter: nodemailer.Transporter;

    constructor() {
        // Configuración para Gmail con diagnóstico
        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASSWORD;

        console.log('[EMAIL] ========== DIAGNÓSTICO ==========');
        console.log('[EMAIL] EMAIL_USER:', emailUser || 'undefined');
        console.log('[EMAIL] EMAIL_PASSWORD:', emailPass ? `${emailPass.substring(0, 4)}...` : 'undefined');
        console.log('[EMAIL] Password length:', emailPass?.length || 0);
        console.log('[EMAIL] =====================================');

        if (!emailUser || !emailPass) {
            console.error('[EMAIL] ⚠️ ADVERTENCIA: Credenciales no configuradas');
            console.error('[EMAIL] El sistema NO podrá enviar emails');
            return;
        }

        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: emailUser,
                pass: emailPass
            }
        });

        console.log('[EMAIL] ✅ Transporter Gmail creado');
    }

    async sendAlertEmail(to: string, alert: SystemAlert): Promise<void> {
        const subject = this.getEmailSubject(alert);
        const html = this.getEmailTemplate(alert);

        try {
            const info = await this.transporter.sendMail({
                from: '"Sistema de Alertas" <noreply@cotizaciones-gruas.cl>',
                to,
                subject,
                html
            });

            console.log(`[EMAIL] Enviado a ${to}: ${info.messageId}`);
            // Para Ethereal, muestra el preview URL
            if (info.messageId.includes('ethereal')) {
                console.log(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
            }
        } catch (error) {
            console.error(`[EMAIL] Error enviando a ${to}:`, error.message);
        }
    }

    private getEmailSubject(alert: SystemAlert): string {
        const prefix = alert.type === AlertType.CRITICAL ? '🚨 CRÍTICO' :
            alert.type === AlertType.WARNING ? '⚠️ ADVERTENCIA' : 'ℹ️ INFO';
        return `${prefix}: ${alert.title}`;
    }

    private getEmailTemplate(alert: SystemAlert): string {
        const bgColor = alert.type === AlertType.CRITICAL ? '#fee2e2' :
            alert.type === AlertType.WARNING ? '#fef3c7' : '#dbeafe';
        const textColor = alert.type === AlertType.CRITICAL ? '#991b1b' :
            alert.type === AlertType.WARNING ? '#92400e' : '#1e40af';

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Inter', Arial, sans-serif; background-color: #f3f4f6; margin: 0; padding: 20px; }
                    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white; }
                    .alert-box { margin: 20px; padding: 20px; background: ${bgColor}; border-left: 4px solid ${textColor}; border-radius: 8px; }
                    .alert-title { font-size: 18px; font-weight: bold; color: ${textColor}; margin-bottom: 10px; }
                    .alert-message { color: #374151; line-height: 1.6; }
                    .footer { padding: 20px; text-align: center; color: #6b7280; font-size: 12px; border-top: 1px solid #e5e7eb; }
                    .timestamp { color: #9ca3af; font-size: 14px; margin-top: 10px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin: 0;">🔔 Sistema de Alertas</h1>
                        <p style="margin: 10px 0 0 0; opacity: 0.9;">Cotizaciones Grúas</p>
                    </div>
                    <div class="alert-box">
                        <div class="alert-title">${alert.title}</div>
                        <div class="alert-message">${alert.message}</div>
                        <div class="timestamp">
                            📅 ${new Date(alert.createdAt).toLocaleString('es-CL')}
                        </div>
                    </div>
                    <div class="footer">
                        <p>Este es un mensaje automático del sistema de notificaciones.</p>
                        <p>Por favor no responda a este correo.</p>
                    </div>
                </div>
            </body>
            </html>
        `;
    }

    async sendDailySummary(to: string, alerts: SystemAlert[]): Promise<void> {
        const subject = `📊 Resumen Diario de Alertas - ${new Date().toLocaleDateString('es-CL')}`;

        const alertsHtml = alerts.map(alert => {
            const icon = alert.type === AlertType.CRITICAL ? '🚨' :
                alert.type === AlertType.WARNING ? '⚠️' : 'ℹ️';
            return `<li style="margin-bottom: 10px;"><strong>${icon} ${alert.title}</strong><br/>${alert.message}</li>`;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"></head>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Resumen Diario de Alertas</h2>
                <p>Se han registrado ${alerts.length} alerta(s) en las últimas 24 horas:</p>
                <ul>${alertsHtml}</ul>
                <p style="color: #6b7280; font-size: 12px;">Sistema de Notificaciones - Cotizaciones Grúas</p>
            </body>
            </html>
        `;

        try {
            await this.transporter.sendMail({
                from: '"Sistema de Alertas" <noreply@cotizaciones-gruas.cl>',
                to,
                subject,
                html
            });
            console.log(`[EMAIL] Resumen diario enviado a ${to}`);
        } catch (error) {
            console.error(`[EMAIL] Error enviando resumen:`, error.message);
        }
    }
}
