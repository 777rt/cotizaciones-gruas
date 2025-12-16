import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum DiscountType {
    PERCENTAGE = 'PERCENTAGE',
    FIXED_PRICE = 'FIXED_PRICE'
}

@Entity('discount_policies')
export class DiscountPolicy {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string; // "Volumen > 10 Equipos"

    @Column('int')
    minQuantity: number;

    @Column('int', { nullable: true })
    minDurationMonths: number;

    @Column({
        type: 'enum',
        enum: DiscountType,
        default: DiscountType.PERCENTAGE
    })
    type: DiscountType;

    @Column('decimal', { precision: 10, scale: 2 })
    value: number; // 10 (%) or 500000 (Fixed Price)

    @Column({ default: false })
    overrideCatalog: boolean; // Priority: if true, ignores other discounts
}
