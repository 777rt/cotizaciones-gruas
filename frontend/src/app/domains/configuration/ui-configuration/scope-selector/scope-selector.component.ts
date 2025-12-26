import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemConfigService } from '../../../shared/data-access/system-config.service';
import { ConfigScope } from '../../data-access/configuration.service';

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
    templateUrl: './scope-selector.component.html',
    styleUrls: ['./scope-selector.component.css']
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
