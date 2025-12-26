import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatStepperModule } from '@angular/material/stepper';
import { FormsModule } from '@angular/forms';
import { GovernanceService, GovernancePolicy } from '../../../../../configuration/data-access/governance.service';

@Component({
    selector: 'app-governance-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatSlideToggleModule,
        MatStepperModule,
        FormsModule
    ],
    templateUrl: './governance-manager.component.html',
    styleUrls: ['./governance-manager.component.css']
})
export class GovernanceManagerComponent implements OnInit {
    policies: GovernancePolicy[] = [];
    auditLogs: any[] = [];
    roadmap: any;

    constructor(private govService: GovernanceService) { }

    ngOnInit() {
        this.govService.getPolicies().subscribe(d => this.policies = d);
        this.govService.getAuditLogs().subscribe(d => this.auditLogs = d);
        this.govService.getRoadmap().subscribe(d => this.roadmap = d);
    }

    updatePolicy(policy: GovernancePolicy) {
        this.govService.updatePolicy(policy.id, { requiresApproval: policy.requiresApproval }).subscribe();
    }
}
