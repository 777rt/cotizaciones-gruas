import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BibliotecaService, DocumentoTecnico, CategoriaDocumento } from '@app/domains/biblioteca/data-access/biblioteca.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-biblioteca-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule, FormsModule],
    templateUrl: './biblioteca-dashboard.component.html',
    styleUrls: ['./biblioteca-dashboard.component.css']
})
export class BibliotecaDashboardComponent implements OnInit {
    docs: DocumentoTecnico[] = [];
    filteredDocs: DocumentoTecnico[] = [];
    loading = true;

    categories = Object.values(CategoriaDocumento);
    selectedCategory: string | null = null;
    selectedModel: string = '';
    searchTerm: string = '';

    constructor(private bibliotecaService: BibliotecaService) { }

    ngOnInit(): void {
        this.loadDocs();
    }

    loadDocs(): void {
        this.loading = true;
        this.bibliotecaService.findAll(this.selectedCategory || undefined, this.selectedModel || undefined)
            .subscribe({
                next: (data: DocumentoTecnico[]) => {
                    this.docs = data;
                    this.filterDocs();
                    this.loading = false;
                },
                error: (err: any) => {
                    console.error(err);
                    this.loading = false;
                }
            });
    }

    setCategory(category: string | null): void {
        this.selectedCategory = category;
        this.loadDocs();
    }

    filterDocs(): void {
        const term = this.searchTerm.toLowerCase();
        this.filteredDocs = this.docs.filter(d =>
            d.titulo.toLowerCase().includes(term) ||
            (d.descripcion || '').toLowerCase().includes(term) ||
            d.categoria.toLowerCase().includes(term)
        );
    }

    getIconClass(type: string): string {
        return type; // 'PDF', 'DWG' matches class names
    }

    isExpired(dateStr: Date | undefined): boolean {
        if (!dateStr) return false;
        return new Date(dateStr) < new Date();
    }

    openUploadModal(): void {
        alert('Funcionalidad de Subida en desarrollo. Integrar con un servicio de Storage cloud (S3/Firebase).');
    }
}
