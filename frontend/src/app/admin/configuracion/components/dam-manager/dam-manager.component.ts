import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { DamService, Asset } from '../../../../features/configuration/services/dam.service';

@Component({
    selector: 'app-dam-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatTooltipModule,
        MatDialogModule,
        FormsModule
    ],
    template: `
    <div class="dam-container">
        <!-- Sidebar: Folders (Simplified) -->
        <div class="dam-sidebar">
            <div class="sidebar-header">
                <h3>Biblioteca</h3>
                <button mat-icon-button (click)="createFolder()">
                    <mat-icon>create_new_folder</mat-icon>
                </button>
            </div>
            <ul class="folder-list">
                <li [class.active]="currentFolder === 'all'" (click)="selectFolder('all')">
                    <mat-icon>folder_open</mat-icon> Todos los archivos
                </li>
                <li [class.active]="currentFolder === 'banners'" (click)="selectFolder('banners')">
                    <mat-icon>star_border</mat-icon> Banners
                </li>
                <li [class.active]="currentFolder === 'products'" (click)="selectFolder('products')">
                    <mat-icon>shopping_bag</mat-icon> Productos
                </li>
                <li [class.active]="currentFolder === 'docs'" (click)="selectFolder('docs')">
                    <mat-icon>description</mat-icon> Documentos
                </li>
            </ul>
            
            <div class="upload-zone" (click)="triggerUpload()">
                <mat-icon class="upload-icon">cloud_upload</mat-icon>
                <span>Subir Archivos</span>
            </div>
        </div>

        <!-- Main Content: Asset Grid -->
        <div class="dam-content">
            <div class="content-header">
                <h2>{{ currentFolder === 'all' ? 'Todos los archivos' : currentFolder | titlecase }}</h2>
                <div class="view-controls">
                    <button mat-icon-button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">
                        <mat-icon>grid_view</mat-icon>
                    </button>
                    <button mat-icon-button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">
                        <mat-icon>view_list</mat-icon>
                    </button>
                </div>
            </div>

            <!-- Grid View -->
            <div class="assets-grid" *ngIf="viewMode === 'grid'">
                <div class="asset-card" *ngFor="let asset of assets">
                    <div class="asset-preview" [ngClass]="asset.type.split('/')[0]">
                        <img *ngIf="asset.type.startsWith('image')" [src]="asset.url" [alt]="asset.filename">
                        <mat-icon *ngIf="!asset.type.startsWith('image')">insert_drive_file</mat-icon>
                    </div>
                    <div class="asset-info">
                        <div class="asset-name" [title]="asset.filename">{{ asset.filename }}</div>
                        <div class="asset-meta">{{ formatSize(asset.size) }}</div>
                    </div>
                    <div class="asset-actions">
                        <button mat-icon-button [matMenuTriggerFor]="assetMenu" [matMenuTriggerData]="{asset: asset}">
                            <mat-icon>more_vert</mat-icon>
                        </button>
                    </div>
                </div>
                
                <div *ngIf="assets.length === 0" class="empty-state">
                    <mat-icon>perm_media</mat-icon>
                    <p>No hay activos en esta carpeta.</p>
                </div>
            </div>

            <!-- Menu for asset actions -->
            <mat-menu #assetMenu="matMenu">
                <ng-template matMenuContent let-asset="asset">
                    <button mat-menu-item (click)="showDetails(asset)">
                        <mat-icon>info</mat-icon> Detalles
                    </button>
                    <button mat-menu-item (click)="optimize(asset)">
                        <mat-icon>auto_fix_high</mat-icon> Optimizar
                    </button>
                    <button mat-menu-item>
                        <mat-icon>download</mat-icon> Descargar
                    </button>
                    <button mat-menu-item class="text-red-600" (click)="deleteAsset(asset.id)">
                        <mat-icon color="warn">delete</mat-icon> Eliminar
                    </button>
                </ng-template>
            </mat-menu>

        </div>
    </div>
  `,
    styles: [`
    .dam-container {
        display: flex;
        height: 500px;
        background: #fff;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        overflow: hidden;
    }
    .dam-sidebar {
        width: 250px;
        border-right: 1px solid #e0e0e0;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
    }
    .sidebar-header {
        padding: 1rem;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .sidebar-header h3 { margin: 0; font-size: 1rem; font-weight: 600; }
    
    .folder-list {
        list-style: none;
        padding: 0;
        margin: 0;
        flex-grow: 1;
        overflow-y: auto;
    }
    .folder-list li {
        padding: 0.75rem 1rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        color: #475569;
        transition: background 0.2s;
    }
    .folder-list li:hover { background: #f1f5f9; }
    .folder-list li.active { background: #e0e7ff; color: #3730a3; border-right: 3px solid #3730a3; }
    
    .upload-zone {
        padding: 1.5rem;
        text-align: center;
        border-top: 1px solid #e0e0e0;
        cursor: pointer;
        color: #3b82f6;
    }
    .upload-zone:hover { background: #eff6ff; }
    .upload-icon { font-size: 2rem; width: 2rem; height: 2rem; margin-bottom: 0.5rem; }

    .dam-content {
        flex-grow: 1;
        display: flex;
        flex-direction: column;
        background: white;
    }
    .content-header {
        padding: 1rem;
        border-bottom: 1px solid #e0e0e0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .content-header h2 { margin: 0; font-size: 1.25rem; color: #1e293b; }
    
    .assets-grid {
        flex-grow: 1;
        padding: 1rem;
        overflow-y: auto;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
        align-content: flex-start;
    }
    
    .asset-card {
        border: 1px solid #e2e8f0;
        border-radius: 6px;
        overflow: hidden;
        position: relative;
        transition: box-shadow 0.2s;
    }
    .asset-card:hover { box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
    
    .asset-preview {
        height: 120px;
        background: #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
    }
    .asset-preview img { width: 100%; height: 100%; object-fit: cover; }
    .asset-preview mat-icon { font-size: 3rem; width: 3rem; height: 3rem; color: #94a3b8; }
    
    .asset-info { padding: 0.5rem; }
    .asset-name { font-size: 0.85rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .asset-meta { font-size: 0.7rem; color: #64748b; }
    
    .asset-actions {
        position: absolute;
        top: 4px; right: 4px;
        opacity: 0;
        transition: opacity 0.2s;
        background: rgba(255,255,255,0.8);
        border-radius: 50%;
    }
    .asset-card:hover .asset-actions { opacity: 1; }

    .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        color: #94a3b8;
        padding-top: 3rem;
    }
    .empty-state mat-icon { font-size: 3rem; width: 3rem; height: 3rem; margin-bottom: 0.5rem; }
  `]
})
export class DamManagerComponent implements OnInit {
    assets: Asset[] = [];
    currentFolder = 'all';
    viewMode: 'grid' | 'list' = 'grid';

    constructor(private damService: DamService) { }

    ngOnInit() {
        this.loadAssets();
    }

    loadAssets() {
        this.damService.getAssets(this.currentFolder).subscribe(data => this.assets = data);
    }

    selectFolder(folder: string) {
        this.currentFolder = folder;
        this.loadAssets();
    }

    createFolder() {
        const name = prompt("Nombre de la carpeta:");
        // Mock folder creation by just switching to it concept
        if (name) alert(`Carpeta '${name}' creada (Simulación)`);
    }

    triggerUpload() {
        // Stimulate file input click
        // For demo, we just create a mock asset
        const mockNames = ['banner_hero.jpg', 'product_01.png', 'brochure_2024.pdf', 'logo_v2.svg'];
        const name = mockNames[Math.floor(Math.random() * mockNames.length)];
        const asset: Partial<Asset> = {
            filename: name,
            type: name.endsWith('jpg') || name.endsWith('png') ? 'image/jpeg' : 'application/pdf',
            folder: this.currentFolder === 'all' ? 'root' : this.currentFolder,
            tags: ['new', 'upload']
        };

        this.damService.upload(asset).subscribe(newAsset => {
            this.assets.unshift(newAsset);
        });
    }

    deleteAsset(id: string) {
        if (!confirm('¿Eliminar este archivo?')) return;
        this.damService.delete(id).subscribe(() => {
            this.assets = this.assets.filter(a => a.id !== id);
        });
    }

    optimize(asset: Asset) {
        if (!asset.type.startsWith('image')) {
            alert("Solo las imágenes pueden ser optimizadas.");
            return;
        }

        this.damService.optimize(asset.id).subscribe(res => {
            alert(`Optimización completa!\n\nAhorro: ${res.savings}\nTamaño Original: ${this.formatSize(res.originalSize)}\nNuevo Tamaño: ${this.formatSize(res.newSize)}`);
            this.loadAssets(); // Refresh
        });
    }

    showDetails(asset: Asset) {
        alert(`Detalles del Activo:\n\nNombre: ${asset.filename}\nURL: ${asset.url}\nTipo: ${asset.type}\nDimensiones: ${asset.dimensions || 'N/A'}`);
    }

    formatSize(bytes: number) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
}
