import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { PricingService, CostDefinition, TariffRule, CostType, CostMethodology } from '@app/domains/configuration/data-access/pricing.service';

@Component({
    selector: 'app-pricing-manager',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatTabsModule,
        MatInputModule,
        MatSelectModule,
        MatFormFieldModule,
        FormsModule
    ],
    templateUrl: './pricing-manager.component.html',
    styleUrls: ['./pricing-manager.component.css']
})
export class PricingManagerComponent implements OnInit {
    costs: CostDefinition[] = [];
    tariffs: TariffRule[] = [];
    displayedColumnsCosts: string[] = ['name', 'type', 'value', 'methodology', 'actions'];

    editingCost = false;
    currentCost: Partial<CostDefinition> = {};

    // Simul params
    simParams = { basePrice: 4500000, durationMonths: 12, distanceKm: 150 };
    simResult: any = null;

    constructor(private pricingService: PricingService) { }

    ngOnInit() {
        this.loadCosts();
        this.loadTariffs();
    }

    loadCosts() {
        this.pricingService.getCosts().subscribe((data: CostDefinition[]) => this.costs = data);
    }

    loadTariffs() {
        this.pricingService.getTariffs().subscribe((data: TariffRule[]) => this.tariffs = data);
    }

    openCostEditor(cost?: CostDefinition) {
        this.currentCost = cost ? { ...cost } : { type: CostType.FIXED, methodology: CostMethodology.STANDARD };
        this.editingCost = true;
    }

    saveCost() {
        this.pricingService.saveCost(this.currentCost).subscribe(() => {
            this.editingCost = false;
            this.loadCosts();
        });
    }

    runSimulation() {
        this.pricingService.simulate(this.simParams).subscribe((res: any) => this.simResult = res);
    }
}
