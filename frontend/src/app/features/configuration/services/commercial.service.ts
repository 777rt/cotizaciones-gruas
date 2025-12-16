import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface CustomerSegment {
    id: number;
    name: string;
    priceListId: string;
    priority: number;
    active: boolean;
}

export interface PaymentTerm {
    id: number;
    code: string;
    name: string;
    days: number;
    requiresApproval: boolean;
    lateFeePercent: number;
}

export interface DiscountPolicy {
    id: number;
    name: string;
    minQuantity: number;
    minDurationMonths?: number;
    type: 'PERCENTAGE' | 'FIXED_PRICE';
    value: number;
    overrideCatalog: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class CommercialService {
    private apiUrl = `${environment.apiUrl}/b2b`;

    constructor(private http: HttpClient) { }

    getSegments(): Observable<CustomerSegment[]> { return this.http.get<CustomerSegment[]>(`${this.apiUrl}/segments`); }
    saveSegment(data: Partial<CustomerSegment>): Observable<CustomerSegment> { return this.http.post<CustomerSegment>(`${this.apiUrl}/segments`, data); }

    getTerms(): Observable<PaymentTerm[]> { return this.http.get<PaymentTerm[]>(`${this.apiUrl}/terms`); }
    saveTerm(data: Partial<PaymentTerm>): Observable<PaymentTerm> { return this.http.post<PaymentTerm>(`${this.apiUrl}/terms`, data); }

    getDiscounts(): Observable<DiscountPolicy[]> { return this.http.get<DiscountPolicy[]>(`${this.apiUrl}/discounts`); }
    saveDiscount(data: Partial<DiscountPolicy>): Observable<DiscountPolicy> { return this.http.post<DiscountPolicy>(`${this.apiUrl}/discounts`, data); }
}
