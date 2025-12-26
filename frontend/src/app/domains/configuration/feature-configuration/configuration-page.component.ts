import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScopeSelectorComponent } from '../ui-configuration/scope-selector/scope-selector.component';
import { ConfigFieldComponent } from '../ui-configuration/config-field/config-field.component';
import { ConfigScope } from '../data-access/configuration.service';


@Component({
    selector: 'app-configuration-page',
    standalone: true,
    imports: [CommonModule, ScopeSelectorComponent, ConfigFieldComponent],
    templateUrl: './configuration-page.component.html',
    styleUrls: ['./configuration-page.component.css']
})
export class ConfigurationPageComponent {
    currentScope: ConfigScope = ConfigScope.DEFAULT;
    currentScopeId: number = 0;

    onScopeChanged(event: { scope: ConfigScope, id: number }) {
        console.log('Scope changed to:', event);
        this.currentScope = event.scope;
        this.currentScopeId = event.id;
        // The child components (app-config-field) will detect changes via ngOnChanges and reload
    }
}
