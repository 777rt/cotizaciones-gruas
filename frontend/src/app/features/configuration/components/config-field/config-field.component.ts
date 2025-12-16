import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemConfigService, ConfigScope } from '../../../../core/services/system-config.service';

@Component({
    selector: 'app-config-field',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="config-field-card">
       <div class="header">
           <label class="field-label">{{label}}</label>
           <span class="field-key">{{key}}</span>
       </div>
       
       <div class="input-group">
           <div class="input-wrapper">
               <input 
                   type="text" 
                   [(ngModel)]="currentValue" 
                   [disabled]="isInherited && !isGlobalScope"
                   class="config-input"
                   placeholder="Value..."
               />
           </div>
           
           <div class="checkbox-wrapper" *ngIf="!isGlobalScope">
               <input 
                   id="use_system_{{key}}" 
                   type="checkbox" 
                   [ngModel]="isInherited" 
                   (click)="toggleInherit()"
                   class="inherit-checkbox"
               >
               <label for="use_system_{{key}}" class="checkbox-label">
                   Use system value
               </label>
           </div>
       </div>
       
       <p *ngIf="description" class="description">{{description}}</p>

       <div *ngIf="statusMessage" class="status-message" [ngClass]="statusType">
           {{statusMessage}}
       </div>
       
       <div class="actions">
            <!-- Save button is only needed if not inherited OR if it's global scope -->
            <button 
                *ngIf="(!isInherited || isGlobalScope) && hasChanged" 
                (click)="save()" 
                class="save-btn"
                [disabled]="loading"
            >
                {{ loading ? 'Saving...' : 'Save Config' }}
            </button>
       </div>
    </div>
  `,
    styles: [`
    .config-field-card {
        background: white;
        padding: 1rem;
        border-radius: 4px;
        box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        border: 1px solid #e5e7eb;
        margin-bottom: 1rem;
    }
    .header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
    }
    .field-label {
        display: block;
        font-size: 0.875rem;
        font-weight: 500;
        color: #374151;
    }
    .field-key {
        font-size: 0.75rem;
        color: #9ca3af;
        font-family: monospace;
    }
    .input-group {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-top: 0.5rem;
    }
    .input-wrapper {
        flex-grow: 1;
    }
    .config-input {
        width: 100%;
        padding: 0.5rem;
        border: 1px solid #d1d5db;
        border-radius: 0.375rem;
        font-size: 0.875rem;
    }
    .config-input:focus {
        outline: none;
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.5);
    }
    .config-input:disabled {
        background-color: #f3f4f6;
        color: #6b7280;
    }
    .checkbox-wrapper {
        display: flex;
        align-items: center;
        height: 2.5rem; /* Match input height roughly */
    }
    .inherit-checkbox {
        height: 1rem;
        width: 1rem;
        color: #4f46e5;
        border-radius: 0.25rem;
        cursor: pointer;
    }
    .checkbox-label {
        margin-left: 0.5rem;
        font-size: 0.875rem;
        color: #111827;
        cursor: pointer;
        user-select: none;
    }
    .description {
        font-size: 0.75rem;
        color: #6b7280;
        margin-top: 0.25rem;
    }
    .status-message {
        font-size: 0.75rem;
        margin-top: 0.5rem;
        font-weight: 500;
    }
    .status-message.success { color: #059669; }
    .status-message.error { color: #dc2626; }
    .status-message.info { color: #3b82f6; }
    
    .actions {
        margin-top: 0.75rem;
        display: flex;
        justify-content: flex-end;
    }
    .save-btn {
        background-color: #4f46e5;
        color: white;
        padding: 0.375rem 1rem;
        border-radius: 0.25rem;
        font-size: 0.875rem;
        border: none;
        cursor: pointer;
        transition: background-color 0.2s;
    }
    .save-btn:hover {
        background-color: #4338ca;
    }
    .save-btn:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
  `]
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
