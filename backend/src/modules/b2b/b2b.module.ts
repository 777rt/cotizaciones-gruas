import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { B2bController } from './b2b.controller';
import { B2bService } from './b2b.service';
import { CustomerSegment } from './entities/customer-segment.entity';
import { PaymentTerm } from './entities/payment-term.entity';
import { DiscountPolicy } from './entities/discount-policy.entity';

@Module({
    imports: [TypeOrmModule.forFeature([CustomerSegment, PaymentTerm, DiscountPolicy])],
    controllers: [B2bController],
    providers: [B2bService],
    exports: [B2bService]
})
export class B2bModule { }
