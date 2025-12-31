import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@app/domains/auth/data-access/auth.service';
import { ChatbotService } from '../../data-access/chatbot.service';

interface MenuItem {
    label: string;
    icon: string;
    route: string;
}

interface ChatMessage {
    text: string;
    from: 'user' | 'bot';
    time: string;
    action?: { label: string, route: string };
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

    // --- Chatbot ---
    showChat = false;
    isTyping = false;
    chatMessages: ChatMessage[] = [];
    hasUnreadMessages = false;

    constructor(
        private authService: AuthService,
        private router: Router,
        private chatbotService: ChatbotService
    ) {
        const user = this.authService.currentUserValue;
        if (user) {
            this.userName = `${user.nombre || ''} ${user.apellido || ''}`.trim() || user.nombreUsuario || 'Usuario';
            this.userRole = this.formatRole(user.rol || 'comercial');
        }
    }

    ngOnInit() {
        this.resetChat();
    }

    resetChat() {
        this.chatMessages = [
            { text: 'Hola, soy tu asistente inteligente. 🧠', from: 'bot', time: 'Ahora' }
        ];

        // Context-aware greeting
        const currentUrl = this.router.url;
        if (currentUrl.includes('pipeline')) {
            this.pushBotMessage('Veo que estás revisando el Pipeline. ¿Necesitas ayuda moviendo alguna oportunidad?');
        } else if (currentUrl.includes('cotizador')) {
            this.pushBotMessage('Modo Cotizador activo. Pregúntame sobre precios o disponibilidad.');
        } else {
            this.pushBotMessage('¿En qué te puedo ayudar hoy?');
        }
    }

    pushBotMessage(text: string) {
        this.chatMessages.push({ text, from: 'bot', time: 'Ahora' });
        if (!this.showChat) this.hasUnreadMessages = true;
    }

    toggleChat(): void {
        this.showChat = !this.showChat;
        if (this.showChat) {
            this.hasUnreadMessages = false;
            this.scrollToBottom();
        }
    }

    sendMessage(text: string): void {
        if (!text.trim()) return;

        const now = new Date();
        const timeString = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

        this.chatMessages.push({ text: text, from: 'user', time: timeString });
        this.scrollToBottom();
        this.isTyping = true;
        this.scrollToBottom();

        const currentContext = this.router.url;

        setTimeout(() => {
            this.chatbotService.ask(text, currentContext).subscribe({
                next: (response: any) => {
                    this.isTyping = false;
                    this.chatMessages.push({
                        text: response.text,
                        from: 'bot',
                        time: timeString,
                        action: response.action
                    });
                    this.scrollToBottom();
                },
                error: (err: any) => {
                    this.isTyping = false;
                    this.chatMessages.push({
                        text: 'Lo siento, no pude conectar con mi base de conocimientos. 🔌',
                        from: 'bot',
                        time: timeString
                    });
                    this.scrollToBottom();
                }
            });
        }, 1000);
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

    toggleSidebar(): void {
        this.sidebarOpen = !this.sidebarOpen;
    }

    logout(): void {
        this.authService.logout();
    }

    navigateTo(route: string): void {
        this.router.navigate([route]);
        if (window.innerWidth < 1024) {
            this.sidebarOpen = false;
        }
    }

    formatRole(role: string): string {
        const roleMap: { [key: string]: string } = {
            'administrador': 'Administrador',
            'comercial': 'Ejecutivo Comercial',
            'gerente_comercial': 'Gerente Comercial'
        };
        return roleMap[role] || role;
    }
}
