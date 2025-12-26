import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { CommercialService, CustomerSegment, PaymentTerm, DiscountPolicy } from '@app/domains/configuration/data-access/commercial.service';

@Component({
    selector: 'app-commercial-manager',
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
        MatCheckboxModule,
        MatFormFieldModule,
        FormsModule
    ],
    templateUrl: './commercial-manager.component.html',
    styleUrls: ['./commercial-manager.component.css']
})
export class CommercialManagerComponent implements OnInit {
    segments: CustomerSegment[] = [];
    terms: PaymentTerm[] = [];
    discounts: DiscountPolicy[] = [];

    editingDiscount = false;
    currentDiscount: Partial<DiscountPolicy> = {};

    constructor(private commService: CommercialService) { }

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.commService.getSegments().subscribe((d: CustomerSegment[]) => this.segments = d);
        this.commService.getTerms().subscribe((d: PaymentTerm[]) => this.terms = d);
        this.commService.getDiscounts().subscribe((d: DiscountPolicy[]) => this.discounts = d);
    }

    openSegmentEditor() { alert('Funcionalidad de edición de segmentos completa PRONTO.'); }
    openTermEditor() { alert('Editor de términos PRONTO.'); }

    openDiscountEditor() {
        this.currentDiscount = { type: 'PERCENTAGE', overrideCatalog: false };
        this.editingDiscount = true;
    }

    saveDiscount() {
        this.commService.saveDiscount(this.currentDiscount).subscribe(() => {
            this.editingDiscount = false;
            this.loadData();
        });
    }
}
