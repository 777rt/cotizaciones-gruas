import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { B2bService } from './b2b.service';
import { CustomerSegment } from './entities/customer-segment.entity';
import { PaymentTerm } from './entities/payment-term.entity';
import { DiscountPolicy } from './entities/discount-policy.entity';

@Controller('b2b')
export class B2bController {
    constructor(private readonly b2bService: B2bService) { }

    // Segments
    @Get('segments')
    findAllSegments() { return this.b2bService.findAllSegments(); }

    @Post('segments')
    createSegment(@Body() dt: Partial<CustomerSegment>) { return this.b2bService.createSegment(dt); }

    // Terms
    @Get('terms')
    findAllTerms() { return this.b2bService.findAllTerms(); }

    @Post('terms')
    createTerm(@Body() dt: Partial<PaymentTerm>) { return this.b2bService.createTerm(dt); }

    // Discounts
    @Get('discounts')
    findAllDiscounts() { return this.b2bService.findAllDiscounts(); }

    @Post('discounts')
    createDiscount(@Body() dt: Partial<DiscountPolicy>) { return this.b2bService.createDiscount(dt); }
}
