import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ContactsService, Contact } from '../../services/contacts.service';

@Component({
    selector: 'app-contact-list',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, FormsModule],
    template: `
    <div class="contacts-container">
        <header class="page-header">
            <div class="header-left">
                <h1>👥 Directorio de Contactos</h1>
                <p>Gestiona los roles clave de tus obras y clientes</p>
            </div>
            <button class="btn-primary" routerLink="/comercial/contactos/nuevo">
                <mat-icon>person_add</mat-icon> Nuevo Contacto
            </button>
        </header>

        <!-- Filters -->
        <section class="filters-section">
            <div class="search-box">
                <mat-icon>search</mat-icon>
                <input type="text" 
                       placeholder="Buscar por nombre, cargo o empresa..." 
                       [(ngModel)]="searchTerm"
                       (input)="filterContacts()" />
            </div>
            <!-- Role Filter could go here -->
        </section>

        <!-- Grid Cards -->
        <div class="contacts-grid" *ngIf="!loading">
            <div class="contact-card" *ngFor="let contact of filteredContacts">
                <div class="card-header-actions">
                    <span class="role-badge" [ngClass]="getRoleClass(contact.cargo)">{{ contact.cargo }}</span>
                    <button class="btn-icon-light" [routerLink]="['/comercial/contactos/editar', contact.id]">
                        <mat-icon>edit</mat-icon>
                    </button>
                </div>
                
                <div class="contact-avatar">
                   {{ getInitials(contact.nombre, contact.apellido) }}
                </div>
                
                <div class="contact-info">
                    <h3>{{ contact.nombre }} {{ contact.apellido }}</h3>
                    <p class="company" *ngIf="contact.cliente">
                        <mat-icon>business</mat-icon> {{ contact.cliente.razonSocial || 'Sin Empresa' }}
                    </p>
                    
                    <div class="contact-methods">
                        <a [href]="getWhatsappLink(contact.telefono)" target="_blank" class="method-btn whatsapp" *ngIf="contact.telefono" title="Abrir WhatsApp">
                            <mat-icon>chat</mat-icon> WhatsApp
                        </a>
                        <a [href]="'mailto:' + contact.email" class="method-btn email" *ngIf="contact.email" title="Enviar Correo">
                            <mat-icon>email</mat-icon>
                        </a>
                        <a [href]="'tel:' + contact.telefono" class="method-btn phone" *ngIf="contact.telefono" title="Llamar">
                            <mat-icon>call</mat-icon>
                        </a>
                    </div>
                </div>

                <div class="active-projects" *ngIf="contact.cuentas && contact.cuentas.length > 0">
                    <small>Proyectos Activos:</small>
                    <div class="project-tags">
                        <span class="project-tag" *ngFor="let c of contact.cuentas | slice:0:2">
                            {{ c.nombreProyecto }}
                        </span>
                        <span class="more-tag" *ngIf="contact.cuentas.length > 2">+{{ contact.cuentas.length - 2 }}</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div *ngIf="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Cargando contactos...</p>
        </div>
    </div>
    `,
    styles: [`
        .contacts-container {
            padding: 24px;
            max-width: 1400px;
            margin: 0 auto;
        }
        .page-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
        }
        .page-header h1 { margin: 0; font-size: 24px; color: #0f172a; }
        .page-header p { margin: 4px 0 0; color: #64748b; }
        
        .btn-primary {
            background: #2563eb;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            font-weight: 500;
        }
        
        .filters-section { margin-bottom: 24px; }
        .search-box {
            display: flex;
            align-items: center;
            background: white;
            padding: 10px 16px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            gap: 10px;
            max-width: 400px;
        }
        .search-box input { border: none; outline: none; width: 100%; font-size: 14px; }
        
        .contacts-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
        }
        
        .contact-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            border: 1px solid #e2e8f0;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            position: relative;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .contact-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
        
        .card-header-actions {
            width: 100%;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 10px;
        }
        
        .role-badge {
            font-size: 11px;
            padding: 4px 8px;
            border-radius: 12px;
            font-weight: 600;
            background: #f1f5f9;
            color: #475569;
        }
        .role-badge.admin { background: #dbeafe; color: #1e40af; } /* Admin Obra */
        .role-badge.jefe { background: #fee2e2; color: #991b1b; } /* Jefe Terreno */
        .role-badge.sso { background: #dcfce7; color: #166534; } /* Prevencion */
        
        .btn-icon-light {
            background: transparent;
            border: none;
            color: #94a3b8;
            cursor: pointer;
        }
        .btn-icon-light:hover { color: #334155; }
        
        .contact-avatar {
            width: 64px;
            height: 64px;
            border-radius: 50%;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        
        .contact-info h3 { margin: 0 0 4px; font-size: 18px; color: #1e293b; }
        .contact-info .company {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            color: #64748b;
            font-size: 13px;
            margin: 0 0 20px;
        }
        
        .contact-methods {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-bottom: 20px;
        }
        .method-btn {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 8px 12px;
            border-radius: 6px;
            text-decoration: none;
            font-size: 13px;
            font-weight: 500;
            transition: all 0.2s;
        }
        .method-btn.whatsapp { background: #dcfce7; color: #166534; }
        .method-btn.whatsapp:hover { background: #bbf7d0; }
        .method-btn.email { background: #f1f5f9; color: #475569; }
        .method-btn.phone { background: #f1f5f9; color: #475569; }
        
        .active-projects {
            width: 100%;
            border-top: 1px solid #f1f5f9;
            padding-top: 12px;
            text-align: left;
        }
        .active-projects small {
            display: block;
            color: #94a3b8;
            font-size: 11px;
            margin-bottom: 6px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .project-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        }
        .project-tag {
            background: #fffbeb;
            border: 1px solid #fehmec;
            color: #b45309;
            font-size: 11px;
            padding: 2px 8px;
            border-radius: 4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%;
        }
        .more-tag { font-size: 11px; color: #94a3b8; }
    `]
})
export class ContactListComponent implements OnInit {
    contacts: Contact[] = [];
    filteredContacts: Contact[] = [];
    searchTerm = '';
    loading = true;

    constructor(private contactsService: ContactsService) { }

    ngOnInit(): void {
        this.loadContacts();
    }

    loadContacts(): void {
        this.loading = true;
        this.contactsService.findAll().subscribe({
            next: (data) => {
                this.contacts = data;
                this.filteredContacts = data;
                this.loading = false;
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
            }
        });
    }

    filterContacts(): void {
        const term = this.searchTerm.toLowerCase();
        this.filteredContacts = this.contacts.filter(c =>
            c.nombre.toLowerCase().includes(term) ||
            c.apellido.toLowerCase().includes(term) ||
            (c.cliente?.razonSocial || '').toLowerCase().includes(term) ||
            c.cargo.toLowerCase().includes(term)
        );
    }

    getInitials(name: string, surname: string): string {
        return (name.charAt(0) + surname.charAt(0)).toUpperCase();
    }

    getRoleClass(role: string): string {
        if (role.includes('Administrador')) return 'admin';
        if (role.includes('Jefe')) return 'jefe';
        if (role.includes('Prevencion')) return 'sso';
        return '';
    }

    getWhatsappLink(phone: string): string {
        // Clean phone
        if (!phone) return '#';
        const clean = phone.replace(/\D/g, '');
        return `https://wa.me/${clean}`;
    }
}
