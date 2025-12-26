import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemConfigService } from '../../../shared/data-access/system-config.service';
import { ConfigScope } from '../../data-access/configuration.service';

@Component({
    selector: 'app-config-field',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './config-field.component.html',
    styleUrls: ['./config-field.component.css']
})
export class ConfigFieldComponent implements OnChanges {
    @Input() key: string = '';
    @Input() label: string = '';
    @Input() description: string = '';
    @Input() scope: ConfigScope = ConfigScope.DEFAULT;
    @Input() scopeId: number = 0;

    currentValue: string = '';
    inheritedValue: string = '';
    isInherited: boolean = false;
    loading: boolean = false;

    statusMessage: string = '';
    statusType: 'success' | 'error' | 'info' = 'info';

    initialValue: string = '';

    constructor(private configService: SystemConfigService) { }

    get isGlobalScope(): boolean {
        return this.scope === ConfigScope.DEFAULT;
    }

    get hasChanged(): boolean {
        return this.currentValue !== this.initialValue;
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['scope'] || changes['scopeId'] || changes['key']) {
            this.loadValue();
        }
    }

    loadValue() {
        this.loading = true;
        this.statusMessage = '';
        this.configService.getResolvedValue(this.key, this.scope, this.scopeId).subscribe({
            next: (res) => {
                this.loading = false;
                if (res) {
                    this.currentValue = res.value;
                    this.isInherited = res.inherited;
                    this.initialValue = res.value;
                    if (res.inherited) {
                        this.inheritedValue = res.value;
                    }
                } else {
                    this.currentValue = '';
                    this.initialValue = '';
                    this.isInherited = !this.isGlobalScope;
                }
            },
            error: (err) => {
                this.loading = false;
                this.statusMessage = 'Error loading value';
                this.statusType = 'error';
            }
        });
    }

    toggleInherit() {
        if (this.isGlobalScope) return;

        const newInheritedState = !this.isInherited;

        if (newInheritedState) {
            if (confirm('Are you sure? This will delete the custom value and use the default.')) {
                this.loading = true;
                this.configService.deleteOverride(this.key, this.scope, this.scopeId).subscribe({
                    next: () => {
                        this.statusMessage = 'Restored to system value';
                        this.statusType = 'success';
                        this.loadValue();
                    },
                    error: (err) => {
                        this.loading = false;
                        this.statusMessage = 'Error restoring value';
                        this.statusType = 'error';
                    }
                });
            } else {
                // Reset UI if needed, but since it's driven by isInherited which we didn't change yet, we are fine.
                // Wait, we toggle it AFTER confirm? Model update is immediate? 
                // With (click) handler, model update happens if we don't preventDefault.
                // Since I used (click), the checkbox check might have happened. 
                // I should force revert if cancelled.
                // This is why I use [ngModel] and (click) instead of [(ngModel)].
                // If I use (click) it prevents default if I return false?
                // Simplest is to reload/re-evaluate.
                setTimeout(() => this.isInherited = !newInheritedState);
            }
        } else {
            this.isInherited = false;
        }
    }

    save() {
        this.loading = true;
        this.configService.saveConfig(this.key, this.currentValue, this.scope, this.scopeId).subscribe({
            next: () => {
                this.loading = false;
                this.statusMessage = 'Available Saved';
                this.statusType = 'success';
                this.initialValue = this.currentValue;
                this.isInherited = false;
                setTimeout(() => this.statusMessage = '', 3000);
            },
            error: (err) => {
                this.loading = false;
                this.statusMessage = 'Error saving';
                this.statusType = 'error';
            }
        });
    }
}
