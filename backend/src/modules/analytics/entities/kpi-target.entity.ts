import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('kpi_targets')
export class KpiTarget {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string; // e.g., "Conversion Rate", "Min OEE", "Max Churn"

    @Column()
    category: string; // "SALES", "OPERATIONS", "FINANCIAL"

    @Column('decimal', { precision: 10, scale: 2 })
    targetValue: number;

    @Column()
    unit: string; // "%", "Days", "CLP"

    @Column({ nullable: true })
    warningThreshold: number; // Value to trigger alert

    @UpdateDateColumn()
    updatedAt: Date;
}
