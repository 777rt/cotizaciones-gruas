import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemConfigService, ConfigScope } from '../../../../core/services/system-config.service';

interface ScopeOption {
    label: string;
    scope: ConfigScope;
    id: number;
    indent: number;
}

@Component({
    selector: 'app-scope-selector',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="scope-selector-card">
      <div class="header">
        <div>
           <h3 class="title">Configuración Scope</h3>
           <p class="subtitle">Seleccione el ámbito de configuración para editar.</p>
        </div>
        <div class="selector-container">
             <select 
                [ngModel]="currentValue" 
                (ngModelChange)="onSelectChange($event)"
                class="scope-select"
             >
                <option [ngValue]="defaultScope">Global (Default)</option>
                <ng-container *ngFor="let option of options">
                    <option [ngValue]="option">
                        {{ getIndent(option.indent) }} {{ option.label }}
                    </option>
                </ng-container>
             </select>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .scope-selector-card {
        background: white;
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        margin-bottom: 1.5rem;
        border: 1px solid #e0e0e0;
    }
    .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    .title {
        font-size: 1.125rem;
        font-weight: 500;
        color: #111827;
        margin: 0;
    }
    .subtitle {
        font-size: 0.875rem;
        color: #6b7280;
        margin: 0;
    }
    .selector-container {
        width: 50%;
    }
    .scope-select {
        display: block;
        width: 100%;
        padding: 0.5rem 0.75rem; /* pl-3 pr-10 py-2 */
        font-size: 1rem;
        line-height: 1.5rem;
        color: #111827;
        background-color: #fff;
        background-image: none;
        border: 1px solid #d1d5db;
        border-radius: 0.375rem;
        box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    }
    .scope-select:focus {
        border-color: #6366f1;
        outline: none;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.5);
    }
  `]
})
export class ScopeSelectorComponent {
    @Output() scopeChanged = new EventEmitter<{ scope: ConfigScope, scopeId: number }>();

    defaultScope = { label: 'Global (Default)', scope: ConfigScope.DEFAULT, id: 0, indent: 0 };

    // Flattened structure for select
    options: ScopeOption[] = [
        { label: 'Main Website', scope: ConfigScope.WEBSITE, id: 1, indent: 0 },
        { label: 'Main Store', scope: ConfigScope.STORE, id: 1, indent: 1 },
        { label: 'Secondary Store', scope: ConfigScope.STORE, id: 2, indent: 1 },
    ];

    currentValue: any = this.defaultScope;

    onSelectChange(newValue: any) {
        if (confirm(`¿Está seguro que desea cambiar el ámbito a "${newValue.label}"? Esto recargará los valores de configuración.`)) {
            this.currentValue = newValue;
            this.scopeChanged.emit({ scope: newValue.scope, scopeId: newValue.id });
        } else {
            // Revert selection
            const old = this.currentValue;
            this.currentValue = null;
            setTimeout(() => this.currentValue = old);
        }
    }

    getIndent(level: number): string {
        return '-'.repeat(level * 2) + (level > 0 ? ' ' : '');
    }
}
