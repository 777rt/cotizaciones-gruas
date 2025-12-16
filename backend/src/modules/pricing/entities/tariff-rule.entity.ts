import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum TariffType {
    DURATION = 'DURATION', // Discount by months
    SEASONAL = 'SEASONAL', // Summer/Winter rates
    VOLUME = 'VOLUME' // Multiple cranes discount
}

@Entity('tariff_rules')
export class TariffRule {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string; // "Descuento Largo Plazo > 6 meses"

    @Column({
        type: 'enum',
        enum: TariffType
    })
    type: TariffType;

    @Column('int', { nullable: true })
    min_value: number; // e.g., 6 (months)

    @Column('int', { nullable: true })
    max_value: number; // e.g., 12 (months)

    @Column('decimal', { precision: 5, scale: 2 })
    factor: number; // e.g. 0.90 for 10% discount, or 1.10 for surcharge

    @Column({ default: true })
    active: boolean;
}
