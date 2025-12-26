import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { IntegrationsService, IntegrationConfig, IntegrationLog } from '@app/domains/configuration/data-access/integrations.service';

@Component({
    selector: 'app-integrations-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatChipsModule,
        MatTooltipModule,
        FormsModule
    ],
    templateUrl: './integrations-manager.component.html',
    styleUrls: ['./integrations-manager.component.css']
})
export class IntegrationsManagerComponent implements OnInit {
    configs: IntegrationConfig[] = [];
    logs: IntegrationLog[] = [];
    loading: { [key: string]: boolean } = {};

    constructor(private intService: IntegrationsService) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.intService.getConfig().subscribe((d: IntegrationConfig[]) => {
            this.configs = d;
            // If empty, init mock data
            if (d.length === 0) this.initMockData();
        });
        this.intService.getLogs().subscribe((d: IntegrationLog[]) => this.logs = d);
    }

    initMockData() {
        // Just for demo if DB is empty
        this.configs = [
            { id: 1, systemName: 'SAP S/4HANA', endpointUrl: 'https://api.sap.corp/v1', type: 'REST', isActive: true, syncIntervalSeconds: 300, lastSyncStatus: 'SUCCESS', lastSyncAt: new Date().toISOString() },
            { id: 2, systemName: 'Salesforce CRM', endpointUrl: 'https://na1.salesforce.com', type: 'SOAP', isActive: true, syncIntervalSeconds: 60, lastSyncStatus: 'SUCCESS', lastSyncAt: new Date().toISOString() },
            { id: 3, systemName: 'WMS Logistics', endpointUrl: 'https://wms.internal', type: 'REST', isActive: false, syncIntervalSeconds: 900, lastSyncStatus: 'PENDING', lastSyncAt: new Date().toISOString() }
        ] as any;
    }

    triggerSync(system: string) {
        this.loading[system] = true;
        this.intService.triggerSync(system).subscribe({
            next: (res: any) => {
                this.loading[system] = false;
                this.loadData(); // refresh logs and status
            },
            error: () => this.loading[system] = false
        });
    }
}
