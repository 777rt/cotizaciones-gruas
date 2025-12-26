import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { DamService, Asset } from '@app/domains/configuration/data-access/dam.service';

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
    templateUrl: './dam-manager.component.html',
    styleUrls: ['./dam-manager.component.css']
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
        this.damService.getAssets(this.currentFolder).subscribe((data: Asset[]) => this.assets = data);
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

        this.damService.upload(asset).subscribe((newAsset: Asset) => {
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

        this.damService.optimize(asset.id).subscribe((res: any) => {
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
