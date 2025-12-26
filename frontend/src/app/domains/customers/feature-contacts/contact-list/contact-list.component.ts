import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ContactsService, Contact } from '@app/domains/customers/data-access/contacts.service';

@Component({
    selector: 'app-contact-list',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule, FormsModule],
    templateUrl: './contact-list.component.html',
    styleUrls: ['./contact-list.component.css']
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
            next: (data: Contact[]) => {
                this.contacts = data;
                this.filteredContacts = data;
                this.loading = false;
            },
            error: (err: any) => {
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
        return 'default';
    }

    getWhatsappLink(phone: string): string {
        if (!phone) return '#';
        const clean = phone.replace(/\D/g, '');
        return `https://wa.me/${clean}`;
    }

    getCountByRole(roleKeyword: string): number {
        return this.contacts.filter(c => c.cargo.includes(roleKeyword)).length;
    }
}
