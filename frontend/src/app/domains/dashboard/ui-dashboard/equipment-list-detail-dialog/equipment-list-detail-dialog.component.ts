import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';

@Component({
    selector: 'app-equipment-list-detail-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule, MatTabsModule],
    templateUrl: './equipment-list-detail-dialog.component.html',
    styleUrl: './equipment-list-detail-dialog.component.css'
})
export class EquipmentListDetailDialogComponent {
    Math = Math;

    constructor(
        public dialogRef: MatDialogRef<EquipmentListDetailDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) { }

    getIconForType(): string {
        const kpiName = this.data.metadata.kpiName;
        if (kpiName.includes('Disponibles')) return 'check_circle';
        if (kpiName.includes('Mantenimiento')) return 'build';
        if (kpiName.includes('Reservados')) return 'work';
        return 'inventory';
    }

    getColorForType(): string {
        const kpiName = this.data.metadata.kpiName;
        if (kpiName.includes('Disponibles')) return 'green';
        if (kpiName.includes('Mantenimiento')) return 'orange';
        if (kpiName.includes('Reservados')) return 'blue';
        return 'teal';
    }

    formatDate(date: any): string {
        if (!date) return '-';
        const d = new Date(date);
        return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    getDaysAgo(date: any): number {
        if (!date) return 0;
        const now = new Date();
        const then = new Date(date);
        return Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60 * 24));
    }

    getPriorityClass(priority: string): string {
        return `priority-${priority.toLowerCase()}`;
    }

    getInsightIcon(type: string): string {
        const icons: Record<string, string> = { 'success': 'check_circle', 'warning': 'warning', 'info': 'info' };
        return icons[type] || 'info';
    }

    getInsightClass(type: string): string {
        return `insight-${type}`;
    }

    close(): void {
        this.dialogRef.close();
    }
}
