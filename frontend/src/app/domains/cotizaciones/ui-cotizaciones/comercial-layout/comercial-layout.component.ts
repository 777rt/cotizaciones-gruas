import { Component, OnInit, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { CotizacionesService, Cotizacion } from '../../data-access/cotizaciones.service';
import { ChatbotService, ChatbotResponse } from '../../data-access/chatbot.service';

interface MenuItem {
    label: string;
    icon: string;
    route: string;
}

interface AppNotification {
    id: number;
    title: string;
    message: string;
    time: string;
    read: boolean;
    type: 'success' | 'warning' | 'error' | 'info';
    timestamp: Date;
}

interface ChatMessage {
    text: string;
    from: 'user' | 'bot';
    time: string;
    action?: { label: string, route: string }; // Botón de acción opcional
}

@Component({
    selector: 'app-comercial-layout',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule],
    templateUrl: './comercial-layout.component.html',
    styleUrls: ['./comercial-layout.component.css']
})
export class ComercialLayoutComponent implements OnInit {
    @ViewChild('chatContainer') chatContainer!: ElementRef;

    sidebarOpen: boolean = false;
    userName: string = 'Usuario';
    userRole: string = 'Comercial';

    // Configuración del menú para el área comercial
    comercialMenuItems: MenuItem[] = [
        { label: 'Panel de Control', icon: 'dashboard', route: '/comercial/dashboard' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Pipeline de Oportunidades', icon: 'view_kanban', route: '/comercial/pipeline' },
        { label: 'Cotizador CPQ', icon: 'calculate', route: '/comercial/cotizador' },
        { label: 'Calendario de Flota', icon: 'calendar_month', route: '/comercial/calendario-flota' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Inventario y Disponibilidad', icon: 'inventory_2', route: '/comercial/inventario' },
        { label: 'Logística y Seguimiento', icon: 'local_shipping', route: '/comercial/logistica' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Gestión de Cuentas (Obras)', icon: 'domain', route: '/comercial/cuentas' },
        { label: 'Directorio de Clientes', icon: 'people_alt', route: '/comercial/clientes' },
        { label: 'Contactos', icon: 'contacts', route: '/comercial/contactos' },
        { label: 'divider', icon: '', route: '' },
        { label: 'Mis Comisiones', icon: 'payments', route: '/comercial/comisiones' },
        { label: 'Biblioteca Técnica', icon: 'library_books', route: '/comercial/biblioteca' }
    ];

    // --- Lógica de Notificaciones ---
    showNotifications = false;
    notifications: AppNotification[] = [];

    // --- Lógica del Chatbot (Asistente) ---
    showChat = false;
    isTyping = false;
    chatMessages: ChatMessage[] = [];

    constructor(
        private authService: AuthService,
        private router: Router,
        private cotizacionesService: CotizacionesService,
        private chatbotService: ChatbotService,
        private elementRef: ElementRef
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = `${user.nombre || ''} ${user.apellido || ''}`.trim() || user.nombre_usuario || 'Usuario';
            this.userRole = this.formatRole(user.rol || 'comercial');
        }
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        // Cerrar Notificaciones al hacer click fuera
        if (this.showNotifications) {
            const clickedInside = this.elementRef.nativeElement.querySelector('.notifications-wrapper')?.contains(event.target);
            if (!clickedInside) {
                this.showNotifications = false;
            }
        }
    }

    ngOnInit() {
        this.loadNotificationsFromCotizaciones();
        this.resetChat();
    }

    resetChat() {
        this.chatMessages = [
            { text: 'Hola, soy tu asistente inteligente. 🧠', from: 'bot', time: 'Ahora' }
        ];

        // Bienvenida inteligente basada en dónde estoy
        const currentUrl = this.router.url;
        if (currentUrl.includes('pipeline')) {
            this.chatMessages.push({ text: 'Veo que estás revisando el Pipeline. ¿Necesitas ayuda moviendo alguna oportunidad?', from: 'bot', time: 'Ahora' });
        } else if (currentUrl.includes('cotizador')) {
            this.chatMessages.push({ text: 'Modo Cotizador activo. Pregúntame sobre precios o disponibilidad.', from: 'bot', time: 'Ahora' });
        } else if (currentUrl.includes('inventario')) {
            this.chatMessages.push({ text: 'Revisando disponibilidad. ¿Buscas algún equipo en particular?', from: 'bot', time: 'Ahora' });
        } else {
            this.chatMessages.push({ text: '¿En qué te puedo ayudar hoy?', from: 'bot', time: 'Ahora' });
        }
    }

    // --- Métodos del Chatbot ---
    toggleChat(): void {
        this.showChat = !this.showChat;
        if (this.showChat) {
            this.scrollToBottom();
        }
    }

    sendMessage(text: string): void {
        if (!text.trim()) return;

        // 1. Mensaje User
        const now = new Date();
        const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        this.chatMessages.push({ text: text, from: 'user', time: timeString });
        this.scrollToBottom();

        // 2. Typing...
        this.isTyping = true;
        this.scrollToBottom();

        // 3. Consulta al Backend
        const currentContext = this.router.url;

        // Simular delay de red/pensamiento para UX
        setTimeout(() => {
            this.chatbotService.ask(text, currentContext).subscribe({
                next: (response) => {
                    this.isTyping = false;
                    this.chatMessages.push({
                        text: response.text,
                        from: 'bot',
                        time: timeString,
                        action: response.action
                    });
                    this.scrollToBottom();
                },
                error: (err) => {
                    this.isTyping = false;
                    console.error('Chatbot error', err);
                    this.chatMessages.push({
                        text: 'Lo siento, no pude conectar con mi base de conocimientos. 🔌',
                        from: 'bot',
                        time: timeString
                    });
                    this.scrollToBottom();
                }
            });
        }, 1000); // Mínimo 1s de "pensando"
    }

    scrollToBottom(): void {
        setTimeout(() => {
            if (this.chatContainer) {
                this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
            }
        }, 100);
    }

    navigateFromChat(route: string): void {
        this.router.navigate([route]);
        if (window.innerWidth < 1024) this.showChat = false;
    }
    // ---------------------------

    loadNotificationsFromCotizaciones() {
        this.cotizacionesService.getAll().subscribe({
            next: (data: any) => {
                const cotizaciones: Cotizacion[] = Array.isArray(data) ? data : data.data || [];

                const generatedNotifications: AppNotification[] = [];
                const now = new Date();

                const recentCots = cotizaciones
                    .sort((a, b) => {
                        const dateB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                        const dateA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                        return dateB - dateA;
                    })
                    .slice(0, 20);

                recentCots.forEach((cot, index) => {
                    const date = new Date(cot.updatedAt || cot.createdAt || new Date());
                    const estado = cot.estado ? cot.estado.toLowerCase() : 'borrador';

                    let notif: AppNotification | null = null;
                    const clientName = cot.cliente?.razonSocial || 'Cliente';

                    if (['aprobada', 'aceptada', 'cerrada'].includes(estado)) {
                        notif = {
                            id: cot.id || index,
                            title: '¡Cotización Aprobada! 🎉',
                            message: `La cotización #${cot.id} para ${clientName} ha sido aceptada.`,
                            time: this.getTimeDifference(date),
                            read: false,
                            type: 'success',
                            timestamp: date
                        };
                    } else if (['rechazada', 'perdida', 'vencida'].includes(estado)) {
                        notif = {
                            id: cot.id || index,
                            title: 'Oportunidad Perdida',
                            message: `La cotización #${cot.id} ha pasado a estado ${estado}.`,
                            time: this.getTimeDifference(date),
                            read: false,
                            type: 'error',
                            timestamp: date
                        };
                    } else if (['enviada', 'negociacion'].includes(estado)) {
                        const hoursDiff = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
                        if (hoursDiff < 48) {
                            notif = {
                                id: cot.id || index,
                                title: 'Seguimiento Pendiente',
                                message: `La cotización #${cot.id} (${clientName}) requiere seguimiento.`,
                                time: this.getTimeDifference(date),
                                read: hoursDiff > 12,
                                type: 'info',
                                timestamp: date
                            };
                        }
                    } else if (estado === 'borrador') {
                        const hoursDiff = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
                        if (hoursDiff < 24) {
                            notif = {
                                id: cot.id || index,
                                title: 'Borrador Guardado',
                                message: `Puedes continuar editando la cotización #${cot.id}.`,
                                time: this.getTimeDifference(date),
                                read: true,
                                type: 'info',
                                timestamp: date
                            };
                        }
                    }

                    if (notif) {
                        generatedNotifications.push(notif);
                    }
                });

                this.notifications = generatedNotifications.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
            },
            error: (err) => console.error('Error cargando notificaciones', err)
        });
    }

    getTimeDifference(date: Date): string {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Hace un instante';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} h`;
        if (diffDays === 1) return 'Ayer';
        return `Hace ${diffDays} días`;
    }

    get unreadCount(): number {
        return this.notifications.filter(n => !n.read).length;
    }

    toggleNotifications(): void {
        this.showNotifications = !this.showNotifications;
    }

    markAsRead(id: number): void {
        const notif = this.notifications.find(n => n.id === id);
        if (notif) {
            notif.read = true;
        }
    }

    markAllRead(): void {
        this.notifications.forEach(n => n.read = true);
        this.showNotifications = false;
    }

    formatRole(role: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'Administrador',
            'comercial': 'Ejecutivo Comercial',
            'vendedor': 'Vendedor',
            'gerente_comercial': 'Gerente Comercial'
        };
        return roleMap[role] || role.replace('_', ' ');
    }

    toggleSidebar(): void {
        this.sidebarOpen = !this.sidebarOpen;
    }

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/auth/login']);
    }

    navigateTo(route: string): void {
        this.router.navigate([route]);
        if (window.innerWidth < 1024) {
            this.sidebarOpen = false;
        }
    }
}
