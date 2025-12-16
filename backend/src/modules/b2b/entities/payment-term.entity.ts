import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('payment_terms')
export class PaymentTerm {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    code: string; // "NET30", "NET15"

    @Column()
    name: string; // "Crédito 30 Días"

    @Column('int')
    days: number;

    @Column({ default: false })
    requiresApproval: boolean; // Needs finance check

    @Column('decimal', { precision: 5, scale: 2, default: 0 })
    lateFeePercent: number; // Penalty interest
}
