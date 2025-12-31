/**
 * ===============================================================================
 * 📄 Archivo: email.service.ts
 * 📍 Ubicación: backend/src/modules/notifications/email.service.ts
 * 🧩 Módulo: NotificationsModule
 *
 * 📝 Descripción:
 * Servicio encargado de la comunicación por correo electrónico (Email).
 * Utiliza la librería 'nodemailer' para enviar correos transaccionales y alertas del sistema.
 * 
 * ⚙️ Configuración:
 * Requiere variables de entorno (EMAIL_USER, EMAIL_PASSWORD) para autenticarse,
 * generalmente vía Gmail o SMTP estándar.
 * ===============================================================================
 */

import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { SystemAlert, AlertType } from '../notifications/entities/system-alert.entity';

@Injectable()
export class EmailService {
    // Transporte de nodemailer que maneja la conexión SMTP
    private transporter: nodemailer.Transporter;

    constructor() {
        // 1. Obtención de credenciales desde variables de entorno
        const emailUser = process.env.EMAIL_USER;
        const emailPass = process.env.EMAIL_PASSWORD;

        // 2. Validación temprana de configuración
        if (!emailUser || !emailPass) {
            console.error('[EMAIL] ⚠️ ADVERTENCIA: Credenciales no configuradas (EMAIL_USER / EMAIL_PASSWORD)');
            console.error('[EMAIL] El sistema NO podrá enviar emails. Revise el archivo .env');
            return;
        }

        // 3. Inicialización del Transporter (Configurado para Gmail por defecto)
        this.transporter = nodemailer.createTransport({
            service: 'gmail', // Preset para Gmail (host: smtp.gmail.com, port: 465/587)
            auth: {
                user: emailUser,
                pass: emailPass // Debe ser una App Password si se usa 2FA en Gmail
            }
        });
    }

    /**
     * 📧 Enviar una Alerta de Sistema por Email.
     * Construye y envía un correo HTML con el diseño de la alerta.
     * 
     * @param {string} to - Dirección de correo destinatario.
     * @param {SystemAlert} alert - Entidad de alerta con título, mensaje y tipo (CRITICAL, WARNING, INFO).
     * @returns {Promise<void>}
     */
    async sendAlertEmail(to: string, alert: SystemAlert): Promise<void> {
        // Genera asunto y cuerpo dinámicamente
        const subject = this.getEmailSubject(alert);
        const html = this.getEmailTemplate(alert);

        try {
            // Envío asíncrono
            const info = await this.transporter.sendMail({
                from: '"Sistema de Alertas" <noreply@cotizaciones-gruas.cl>', // Sender friendly name
                to,
                subject,
                html
            });

            // Log para debug (útil en desarrollo si se usa Ethereal Email)
            if (info.messageId.includes('ethereal')) {
                // console.log('Preview URL: ' + nodemailer.getTestMessageUrl(info));
            }
        } catch (error) {
            // Manejo de errores silencioso para no romper el flujo principal de la app, solo log.
            console.error(`[EMAIL] Error enviando a ${to}:`, error.message);
        }
    }

    /**
     * 🏷️ Generador de Asuntos.
     * Añade prefijos (emojis) según la severidad para rápida identificación en el inbox.
     * 
     * @param {SystemAlert} alert 
     * @returns {string} Asunto formateado.
     */
    private getEmailSubject(alert: SystemAlert): string {
        const prefix = alert.type === AlertType.CRITICAL ? '🚨 CRÍTICO' :
            alert.type === AlertType.WARNING ? '⚠️ ADVERTENCIA' : 'ℹ️ INFO';
        return `${prefix}: ${alert.title}`;
    }

    /**
     * 🎨 Generador de Template HTML.
     * Crea un diseño responsive y limpio para el correo.
     * Cambia colores (rojo, amarillo, azul) según la severidad de la alerta.
     * 
     * @param {SystemAlert} alert 
     * @returns {string} String HTML completo.
     */
    private getEmailTemplate(alert: SystemAlert): string {
        // Definición de paleta de colores dinámica
        const bgColor = alert.type === AlertType.CRITICAL ? '#fee2e2' : // Rojo suave
            alert.type === AlertType.WARNING ? '#fef3c7' : '#dbeafe';   // Amarillo suave / Azul suave

        const textColor = alert.type === AlertType.CRITICAL ? '#991b1b' : // Rojo oscuro
            alert.type === AlertType.WARNING ? '#92400e' : '#1e40af';     // Marrón / Azul oscuro

        // Retorno de Template String con estilos inline (best practice para emails)
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    /* Reset básico y tipografía */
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

    /**
     * 📊 Enviar Resumen Diario.
     * Agrupa múltiples alertas en una lista simple dentro de un solo correo.
     * Útil para reportes 'Digest' y reducir ruido.
     * 
     * @param {string} to - Destinatario.
     * @param {SystemAlert[]} alerts - Array de alertas a incluir.
     */
    async sendDailySummary(to: string, alerts: SystemAlert[]): Promise<void> {
        const subject = `📊 Resumen Diario de Alertas - ${new Date().toLocaleDateString('es-CL')}`;

        // Mapeo de alertas a items de lista HTML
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

        } catch (error) {
            console.error(`[EMAIL] Error enviando resumen:`, error.message);
        }
    }
}
