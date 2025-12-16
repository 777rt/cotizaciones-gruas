import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScopeSelectorComponent } from '../components/scope-selector/scope-selector.component';
import { ConfigFieldComponent } from '../components/config-field/config-field.component';
import { ConfigScope } from '../services/configuration.service';

@Component({
    selector: 'app-configuration-page',
    standalone: true,
    imports: [CommonModule, ScopeSelectorComponent, ConfigFieldComponent],
    template: `
    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-gray-800 mb-8">System Configuration</h1>
      
      <!-- Scope Selector -->
      <app-scope-selector (scopeChanged)="onScopeChanged($event)"></app-scope-selector>
      
      <div class="grid grid-cols-1 gap-8">
          
          <!-- Section: General -->
          <div class="bg-white rounded-lg shadow overflow-hidden">
              <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 class="text-xl font-semibold text-gray-800">General Settings</h2>
              </div>
              <div class="p-6">
                  <app-config-field 
                      key="general.country.default" 
                      label="Default Country" 
                      description="The default country for new customers."
                      [scope]="currentScope" 
                      [scopeId]="currentScopeId"
                  ></app-config-field>

                  <app-config-field 
                      key="general.locale.timezone" 
                      label="Timezone" 
                      [scope]="currentScope" 
                      [scopeId]="currentScopeId"
                  ></app-config-field>
              </div>
          </div>

          <!-- Section: Sales -->
          <div class="bg-white rounded-lg shadow overflow-hidden">
              <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 class="text-xl font-semibold text-gray-800">Sales Configuration</h2>
              </div>
              <div class="p-6">
                  <app-config-field 
                      key="sales.tax.calculation_method" 
                      label="Tax Calculation Method" 
                      description="Unit based or Row based."
                      [scope]="currentScope" 
                      [scopeId]="currentScopeId"
                  ></app-config-field>
                  
                  <app-config-field 
                      key="sales.orders.send_email" 
                      label="Send Order Emails" 
                      [scope]="currentScope" 
                      [scopeId]="currentScopeId"
                  ></app-config-field>
              </div>
          </div>
          
           <!-- Section: Design -->
          <div class="bg-white rounded-lg shadow overflow-hidden">
              <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
                  <h2 class="text-xl font-semibold text-gray-800">Design</h2>
              </div>
              <div class="p-6">
                  <app-config-field 
                      key="design.header.logo_src" 
                      label="Logo URL" 
                      description="Public URL for the header logo."
                      [scope]="currentScope" 
                      [scopeId]="currentScopeId"
                  ></app-config-field>
              </div>
          </div>

      </div>
    </div>
  `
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
