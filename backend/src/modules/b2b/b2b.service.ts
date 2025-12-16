import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerSegment } from './entities/customer-segment.entity';
import { PaymentTerm } from './entities/payment-term.entity';
import { DiscountPolicy } from './entities/discount-policy.entity';

@Injectable()
export class B2bService {
    constructor(
        @InjectRepository(CustomerSegment) private segRepo: Repository<CustomerSegment>,
        @InjectRepository(PaymentTerm) private termRepo: Repository<PaymentTerm>,
        @InjectRepository(DiscountPolicy) private discRepo: Repository<DiscountPolicy>,
    ) { }

    findAllSegments() { return this.segRepo.find(); }
    createSegment(data: Partial<CustomerSegment>) { return this.segRepo.save(this.segRepo.create(data)); }

    findAllTerms() { return this.termRepo.find(); }
    createTerm(data: Partial<PaymentTerm>) { return this.termRepo.save(this.termRepo.create(data)); }

    findAllDiscounts() { return this.discRepo.find(); }
    createDiscount(data: Partial<DiscountPolicy>) { return this.discRepo.save(this.discRepo.create(data)); }
}
