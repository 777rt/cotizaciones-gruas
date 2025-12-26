import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { SystemConfigService } from '@app/domains/shared/data-access/system-config.service';

@Component({
    selector: 'app-global-variables-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatTableModule,
        MatTooltipModule,
        FormsModule
    ],
    templateUrl: './global-variables-dialog.component.html',
    styleUrls: ['./global-variables-dialog.component.css']
})
export class GlobalVariablesDialogComponent implements OnInit {
    variables: any[] = [];
    loading = true;
    editingVariable: any = null;
    newVariable = {
        key: '',
        value: '',
        category: 'global',
        description: ''
    };
    showAddForm = false;

    displayedColumns: string[] = ['key', 'value', 'description', 'actions'];

    constructor(
        private dialogRef: MatDialogRef<GlobalVariablesDialogComponent>,
        private configService: SystemConfigService
    ) { }

    ngOnInit() {
        this.loadVariables();
    }

    loadVariables() {
        this.loading = true;
        this.configService.findAll().subscribe({
            next: (data: any[]) => {
                this.variables = data.filter((v: any) => v.category === 'global' || !v.category);
                this.loading = false;
                console.log('Global variables loaded:', this.variables);
            },
            error: (err: any) => {
                console.error('Error loading variables:', err);
                this.loading = false;
            }
        });
    }

    startEdit(variable: any) {
        this.editingVariable = { ...variable };
        this.showAddForm = false;
    }

    cancelEdit() {
        this.editingVariable = null;
    }

    saveEdit() {
        if (!this.editingVariable) return;

        this.configService.update(this.editingVariable.id, {
            value: this.editingVariable.value,
            description: this.editingVariable.description
        }).subscribe({
            next: () => {
                alert('Variable actualizada correctamente');
                this.editingVariable = null;
                this.loadVariables();
            },
            error: (err: any) => {
                console.error('Error updating variable:', err);
                alert('Error al actualizar la variable');
            }
        });
    }

    deleteVariable(variable: any) {
        if (!confirm(`¿Está seguro de eliminar la variable "${variable.key}"?`)) {
            return;
        }

        this.configService.delete(variable.id).subscribe({
            next: () => {
                alert('Variable eliminada correctamente');
                this.loadVariables();
            },
            error: (err: any) => {
                console.error('Error deleting variable:', err);
                alert('Error al eliminar la variable');
            }
        });
    }

    toggleAddForm() {
        this.showAddForm = !this.showAddForm;
        this.editingVariable = null;
        if (this.showAddForm) {
            this.newVariable = {
                key: '',
                value: '',
                category: 'global',
                description: ''
            };
        }
    }

    addVariable() {
        if (!this.newVariable.key || !this.newVariable.value) {
            alert('La clave y el valor son obligatorios');
            return;
        }

        this.configService.create({
            key: this.newVariable.key,
            value: this.newVariable.value,
            category: this.newVariable.category,
            description: this.newVariable.description,
            scope: 'default' as any,
            scopeId: 0
        }).subscribe({
            next: () => {
                alert('Variable creada correctamente');
                this.showAddForm = false;
                this.loadVariables();
            },
            error: (err: any) => {
                console.error('Error creating variable:', err);
                alert('Error al crear la variable: ' + (err.error?.message || 'Error desconocido'));
            }
        });
    }

    close() {
        this.dialogRef.close();
    }
}
