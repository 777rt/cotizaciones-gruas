import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { CmsService, CmsPage, Theme } from '../../../../features/configuration/services/cms.service';

@Component({
    selector: 'app-cms-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule,
        MatTableModule,
        MatInputModule,
        MatSelectModule,
        FormsModule
    ],
    template: `
    <div class="cms-container">
        
        <mat-tab-group>
            <!-- Tab 1: Pages Management -->
            <mat-tab label="Páginas y Contenido">
                <div class="tab-content">
                    
                    <div class="flex justify-between items-center mb-4">
                        <p class="text-sm text-gray-600">Gestione el contenido estático y dinámico del sitio.</p>
                        <button mat-raised-button color="primary" (click)="editPage(null)">
                            <mat-icon>add</mat-icon> Nueva Página
                        </button>
                    </div>

                    <div *ngIf="!editingPage; else editorTpl" class="mat-elevation-z2 rounded overflow-hidden bg-white">
                         <table mat-table [dataSource]="pages" class="w-full">
                            <ng-container matColumnDef="title">
                                <th mat-header-cell *matHeaderCellDef> Título </th>
                                <td mat-cell *matCellDef="let page"> {{page.title}} </td>
                            </ng-container>

                            <ng-container matColumnDef="status">
                                <th mat-header-cell *matHeaderCellDef> Estado </th>
                                <td mat-cell *matCellDef="let page"> 
                                    <span class="status-badge" [ngClass]="page.status">{{ page.status | uppercase }}</span>
                                </td>
                            </ng-container>

                            <ng-container matColumnDef="updatedAt">
                                <th mat-header-cell *matHeaderCellDef> Última Edición </th>
                                <td mat-cell *matCellDef="let page"> {{page.updatedAt | date:'short'}} </td>
                            </ng-container>

                            <ng-container matColumnDef="actions">
                                <th mat-header-cell *matHeaderCellDef> Acciones </th>
                                <td mat-cell *matCellDef="let page">
                                    <button mat-icon-button color="accent" (click)="editPage(page)">
                                        <mat-icon>edit</mat-icon>
                                    </button>
                                    <button mat-icon-button color="warn" (click)="deletePage(page.id)">
                                        <mat-icon>delete</mat-icon>
                                    </button>
                                </td>
                            </ng-container>

                            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
                         </table>
                         
                         <div *ngIf="pages.length === 0" class="p-4 text-center text-gray-500">
                             No hay páginas creadas aún.
                         </div>
                    </div>

                    <!-- Simple WYSIWYG Editor Template -->
                    <ng-template #editorTpl>
                        <mat-card class="editor-card">
                            <mat-card-header>
                                <mat-card-title>{{ currentPage.id ? 'Editar Página' : 'Nueva Página' }}</mat-card-title>
                            </mat-card-header>
                            <mat-card-content class="pt-4">
                                <div class="grid grid-cols-2 gap-4 mb-4">
                                    <mat-form-field appearance="outline">
                                        <mat-label>Título</mat-label>
                                        <input matInput [(ngModel)]="currentPage.title" placeholder="Ej: Quiénes Somos">
                                    </mat-form-field>

                                    <mat-form-field appearance="outline">
                                        <mat-label>Slug (URL)</mat-label>
                                        <input matInput [(ngModel)]="currentPage.slug" placeholder="Ej: quienes-somos">
                                    </mat-form-field>
                                </div>
                                <div class="grid grid-cols-2 gap-4 mb-4">
                                     <mat-form-field appearance="outline">
                                        <mat-label>Idioma</mat-label>
                                        <mat-select [(ngModel)]="currentPage.language">
                                            <mat-option value="es">Español</mat-option>
                                            <mat-option value="en">English</mat-option>
                                            <mat-option value="pt">Português</mat-option>
                                        </mat-select>
                                    </mat-form-field>
                                     <mat-form-field appearance="outline">
                                        <mat-label>Estado</mat-label>
                                        <mat-select [(ngModel)]="currentPage.status">
                                            <mat-option value="draft">Borrador</mat-option>
                                            <mat-option value="published">Publicado</mat-option>
                                        </mat-select>
                                    </mat-form-field>
                                </div>

                                <div class="editor-container">
                                    <label class="block text-sm font-medium text-gray-700 mb-2">Contenido</label>
                                    <div class="toolbar">
                                        <button class="tool-btn" (click)="execCmd('bold')"><b>B</b></button>
                                        <button class="tool-btn" (click)="execCmd('italic')"><i>I</i></button>
                                        <button class="tool-btn" (click)="execCmd('underline')"><u>U</u></button>
                                        <span class="divider">|</span>
                                        <button class="tool-btn" (click)="execCmd('justifyLeft')"><mat-icon inline>format_align_left</mat-icon></button>
                                        <button class="tool-btn" (click)="execCmd('justifyCenter')"><mat-icon inline>format_align_center</mat-icon></button>
                                        <button class="tool-btn" (click)="execCmd('justifyRight')"><mat-icon inline>format_align_right</mat-icon></button>
                                    </div>
                                    <div #editor 
                                         class="visual-editor" 
                                         contenteditable="true"
                                         (input)="updateContent($event)"
                                    ></div>
                                </div>
                                
                                <div class="editor-actions mt-4 flex justify-end gap-2">
                                    <button mat-button (click)="cancelEdit()">Cancelar</button>
                                    <button mat-raised-button color="primary" (click)="savePage()">Guardar Cambios</button>
                                </div>
                            </mat-card-content>
                        </mat-card>
                    </ng-template>

                </div>
            </mat-tab>
            
            <!-- Tab 2: Themes & Personalization -->
            <mat-tab label="Temas y Diseño">
                 <div class="tab-content">
                    <p class="text-sm text-gray-600 mb-4">Seleccione la apariencia del sitio según sus objetivos de negocio.</p>
                    
                    <div class="themes-grid">
                        <div class="theme-card" *ngFor="let theme of themes" 
                             [class.active]="activeThemeId === theme.id"
                             (click)="selectTheme(theme.id)">
                            
                            <div class="theme-preview" [style.background-color]="theme.preview">
                                <span class="theme-type-badge">{{ theme.type | uppercase }}</span>
                            </div>
                            <div class="theme-info">
                                <h3>{{ theme.name }}</h3>
                                <div class="theme-meta">
                                    <span *ngIf="theme.responsive"><mat-icon inline>devices</mat-icon> Responsive</span>
                                </div>
                            </div>
                            <div class="selection-overlay" *ngIf="activeThemeId === theme.id">
                                <mat-icon>check_circle</mat-icon>
                                <span>Activo</span>
                            </div>
                        </div>
                    </div>

                    <div class="mt-8 p-4 bg-gray-50 border rounded">
                        <h3 class="font-medium mb-2">Personalización Avanzada</h3>
                        <p class="text-sm text-gray-600 mb-2">Configure CSS personalizado y scripts globales.</p>
                        <button mat-stroked-button>Editar CSS/JS Global</button>
                    </div>

                </div>
            </mat-tab>
        </mat-tab-group>

    </div>
  `,
    styles: [`
    .cms-container { padding-top: 1rem; }
    .tab-content { padding: 1.5rem 0; }
    
    .status-badge {
        font-size: 0.75rem;
        padding: 2px 6px;
        border-radius: 4px;
        background: #e2e8f0;
        color: #475569;
    }
    .status-badge.published { background: #dcfce7; color: #166534; }
    .status-badge.draft { background: #fee2e2; color: #991b1b; }

    /* Editor Styles */
    .editor-container {
        border: 1px solid #d1d5db;
        border-radius: 4px;
        overflow: hidden;
    }
    .toolbar {
        background: #f3f4f6;
        padding: 0.5rem;
        border-bottom: 1px solid #d1d5db;
        display: flex;
        gap: 0.5rem;
        align-items: center;
    }
    .tool-btn {
        background: white;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        padding: 0.25rem 0.5rem;
        cursor: pointer;
        min-width: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .tool-btn:hover { background: #e5e7eb; }
    .divider { color: #9ca3af; }
    
    .visual-editor {
        min-height: 300px;
        padding: 1rem;
        outline: none;
        overflow-y: auto;
    }

    /* Theme Styles */
    .themes-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 1.5rem;
    }
    .theme-card {
        border: 2px solid #e5e7eb;
        border-radius: 8px;
        overflow: hidden;
        cursor: pointer;
        position: relative;
        transition: all 0.2s;
    }
    .theme-card:hover { transform: translateY(-3px); box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .theme-card.active { border-color: #3b82f6; ring: 2px solid #3b82f6; }
    
    .theme-preview {
        height: 150px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .theme-type-badge {
        background: rgba(0,0,0,0.6);
        color: white;
        padding: 4px 8px;
        font-size: 0.75rem;
        border-radius: 12px;
    }
    .theme-info { padding: 1rem; }
    .theme-info h3 { font-weight: 600; margin: 0; }
    .theme-meta { font-size: 0.8rem; color: #6b7280; margin-top: 5px; }
    
    .selection-overlay {
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(59, 130, 246, 0.9);
        color: white;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.2s;
    }
    .theme-card.active .selection-overlay {
        opacity: 1;
        background: rgba(59, 130, 246, 0.1); /* Transparent when active */
        color: #3b82f6;
        align-items: flex-end;
        justify-content: flex-start;
        padding: 10px;
    }
    .theme-card.active .selection-overlay span { font-weight: bold; }
  `]
})
export class CmsManagerComponent implements OnInit {
    pages: CmsPage[] = [];
    displayedColumns: string[] = ['title', 'status', 'updatedAt', 'actions'];

    themes: Theme[] = [];
    activeThemeId = 'modern-corp'; // Mock default

    // Editor State
    editingPage: boolean = false;
    currentPage: Partial<CmsPage> = {};

    constructor(private cmsService: CmsService) { }

    ngOnInit() {
        this.loadPages();
        this.loadThemes();
    }

    loadPages() {
        this.cmsService.getPages().subscribe(data => this.pages = data);
    }

    loadThemes() {
        this.cmsService.getThemes().subscribe(data => this.themes = data);
    }

    // Editor Logic
    editPage(page: CmsPage | null) {
        this.editingPage = true;
        this.currentPage = page ? { ...page } : { status: 'draft', language: 'es' };

        // Timeout to let the editor render before setting content
        setTimeout(() => {
            const editor = document.querySelector('.visual-editor');
            if (editor && this.currentPage.content) {
                editor.innerHTML = this.currentPage.content;
            } else if (editor) {
                editor.innerHTML = '<p>Empiece a escribir aquí...</p>';
            }
        }, 100);
    }

    cancelEdit() {
        this.editingPage = false;
        this.currentPage = {};
    }

    savePage() {
        // Grab content from div
        const editor = document.querySelector('.visual-editor');
        if (editor) {
            this.currentPage.content = editor.innerHTML;
        }

        this.cmsService.savePage(this.currentPage).subscribe(() => {
            this.editingPage = false;
            this.loadPages();
        });
    }

    deletePage(id: string) {
        if (confirm('¿Seguro que desea eliminar esta página?')) {
            this.cmsService.deletePage(id).subscribe(() => this.loadPages());
        }
    }

    execCmd(command: string) {
        document.execCommand(command, false, '');
    }

    updateContent(event: any) {
        // Can auto-save draft here
    }

    selectTheme(id: string) {
        this.activeThemeId = id;
        // Ideally save to config here
    }
}
