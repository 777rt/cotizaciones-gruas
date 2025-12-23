import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BibliotecaService, DocumentoTecnico, CategoriaDocumento } from '../../services/biblioteca.service';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-biblioteca-dashboard',
    standalone: true,
    imports: [CommonModule, MatIconModule, FormsModule],
    template: `
    <div class="biblioteca-container">
        <header class="page-header">
            <div class="header-left">
                <h1>📚 Biblioteca Técnica</h1>
                <p>Centro de cumplimiento normativo y documentación técnica</p>
            </div>
            <button class="btn-primary" (click)="openUploadModal()">
                <mat-icon>cloud_upload</mat-icon> Subir Documento
            </button>
        </header>

        <!-- Search & Filter -->
        <section class="filters-section">
            <div class="search-box">
                <mat-icon>search</mat-icon>
                <input type="text" placeholder="Buscar norma, manual o certificado..." 
                       [(ngModel)]="searchTerm" (input)="filterDocs()">
            </div>
            
            <div class="category-pills">
                <button class="pill" [class.active]="selectedCategory === null" 
                        (click)="setCategory(null)">Todas</button>
                <button class="pill" *ngFor="let cat of categories" 
                        [class.active]="selectedCategory === cat" 
                        (click)="setCategory(cat)">
                    {{ cat }}
                </button>
            </div>
            
            <div class="model-filter">
                <select [(ngModel)]="selectedModel" (change)="loadDocs()">
                    <option value="">Todos los Modelos</option>
                    <option value="Jaso J36">Jaso J36</option>
                    <option value="Potain MC85">Potain MC85</option>
                    <option value="Liebherr 110">Liebherr 110</option>
                </select>
            </div>
        </section>
        
        <!-- Suggested Pack (Visible only when model selected) -->
        <section class="pack-section" *ngIf="selectedModel">
            <div class="pack-alert">
                <div class="alert-content">
                    <mat-icon>folder_special</mat-icon>
                    <div>
                        <strong>Pack Técnico Sugerido: {{ selectedModel }}</strong>
                        <p>Incluye Manuales, Tablas de Carga y Normativa NCh aplicable.</p>
                    </div>
                </div>
                <button class="btn-pack-action">
                    <mat-icon>email</mat-icon> Enviar Pack a Cliente
                </button>
            </div>
        </section>

        <!-- Documents Grid -->
        <div class="docs-grid" *ngIf="!loading">
            <div class="doc-card" *ngFor="let doc of filteredDocs">
                <div class="doc-icon" [ngClass]="getIconClass(doc.tipo_archivo)">
                    <span>{{ doc.tipo_archivo }}</span>
                </div>
                
                <div class="doc-info">
                    <div class="doc-meta">
                        <span class="category-tag">{{ doc.categoria }}</span>
                        <span class="model-tag" *ngIf="doc.modelo_equipo">{{ doc.modelo_equipo }}</span>
                    </div>
                    <h3>{{ doc.titulo }}</h3>
                    <p>{{ doc.descripcion || 'Sin descripción' }}</p>
                    
                    <div class="vigencia" *ngIf="doc.fecha_vigencia">
                        <mat-icon [class.expired]="isExpired(doc.fecha_vigencia)">event_available</mat-icon>
                        <span [class.expired]="isExpired(doc.fecha_vigencia)">
                            Vence: {{ doc.fecha_vigencia | date:'dd/MM/yyyy' }}
                        </span>
                    </div>
                </div>

                <div class="doc-actions">
                    <a [href]="doc.url_archivo" target="_blank" class="btn-icon" title="Ver/Descargar">
                        <mat-icon>visibility</mat-icon>
                    </a>
                    <button class="btn-icon share" title="Compartir">
                        <mat-icon>share</mat-icon>
                    </button>
                </div>
            </div>
        </div>
        
        <div class="loading" *ngIf="loading">
            <div class="spinner"></div>
            <p>Cargando biblioteca...</p>
        </div>
    </div>
    `,
    styles: [`
        .biblioteca-container { padding: 24px; max-width: 1400px; margin: 0 auto; }
        
        .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .page-header h1 { margin: 0; font-size: 24px; color: #0f172a; }
        .page-header p { margin: 4px 0 0; color: #64748b; }
        
        .btn-primary { 
            background: #2563eb; color: white; border: none; padding: 10px 20px; 
            border-radius: 8px; display: flex; align-items: center; gap: 8px; cursor: pointer; 
        }

        .filters-section { 
            display: flex; gap: 20px; flex-wrap: wrap; align-items: center; margin-bottom: 32px; 
            background: white; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;
        }
        
        .search-box { 
            display: flex; align-items: center; background: #f8fafc; padding: 8px 12px; 
            border-radius: 8px; border: 1px solid #cbd5e1; width: 300px;
        }
        .search-box input { border: none; background: transparent; outline: none; width: 100%; margin-left: 8px; }
        
        .category-pills { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
        .pill { 
            background: white; border: 1px solid #cbd5e1; padding: 6px 14px; border-radius: 20px; 
            white-space: nowrap; cursor: pointer; color: #475569; font-size: 13px; transition: all 0.2s;
        }
        .pill.active { background: #3b82f6; color: white; border-color: #3b82f6; }
        
        .model-filter select { 
            padding: 8px 12px; border-radius: 8px; border: 1px solid #cbd5e1; 
            background: white; cursor: pointer; color: #334155;
        }

        /* Pack Alert */
        .pack-section { margin-bottom: 24px; }
        .pack-alert {
            background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 16px;
            display: flex; justify-content: space-between; align-items: center;
        }
        .alert-content { display: flex; gap: 12px; align-items: center; color: #0369a1; }
        .btn-pack-action {
            background: #0ea5e9; color: white; border: none; padding: 8px 16px; border-radius: 6px;
            display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500;
        }

        /* Grid */
        .docs-grid { 
            display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; 
        }
        
        .doc-card {
            background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px;
            display: flex; gap: 16px; align-items: flex-start; transition: box-shadow 0.2s;
        }
        .doc-card:hover { box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
        
        .doc-icon {
            width: 48px; height: 48px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
            font-weight: 700; font-size: 12px; flex-shrink: 0;
        }
        .doc-icon.PDF { background: #fee2e2; color: #991b1b; }
        .doc-icon.DWG { background: #dbeafe; color: #1e40af; }
        .doc-icon.Excel { background: #dcfce7; color: #166534; }
        .doc-icon.Imagen { background: #f3e8ff; color: #6b21a8; }
        
        .doc-info { flex-grow: 1; }
        .doc-meta { display: flex; gap: 6px; margin-bottom: 6px; }
        .category-tag, .model-tag { font-size: 10px; padding: 2px 6px; border-radius: 4px; text-transform: uppercase; }
        .category-tag { background: #f1f5f9; color: #64748b; }
        .model-tag { background: #fff7ed; color: #c2410c; }
        
        .doc-info h3 { margin: 0 0 4px; font-size: 15px; color: #1e293b; line-height: 1.3; }
        .doc-info p { margin: 0 0 8px; font-size: 13px; color: #64748b; line-height: 1.4; }
        
        .vigencia { 
            display: flex; align-items: center; gap: 4px; font-size: 11px; color: #059669; font-weight: 500; 
        }
        .vigencia .expired { color: #dc2626; }
        
        .doc-actions { 
            display: flex; flex-direction: column; gap: 8px; border-left: 1px solid #f1f5f9; padding-left: 12px;
        }
        .btn-icon { 
            background: none; border: none; cursor: pointer; color: #94a3b8; padding: 4px; border-radius: 4px; 
            transition: all 0.2s;
        }
        .btn-icon:hover { color: #3b82f6; background: #eff6ff; }
        .btn-icon.share:hover { color: #8b5cf6; background: #f5f3ff; }
    `]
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
                next: (data) => {
                    this.docs = data;
                    this.filterDocs();
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
    }

    setCategory(category: string | null): void {
        this.selectedCategory = category;
        this.loadDocs(); // Reload from backend or filter locally? For strict filtering, backend.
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
