import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('customer_segments')
export class CustomerSegment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string; // "Distribuidores", "Obra Civil", "VIP"

    @Column({ default: 'standard' })
    priceListId: string; // Reference to pricing catalog ID (mocked for now as string)

    @Column({ default: 0 })
    priority: number; // 1 = High

    @Column({ default: true })
    active: boolean;
}
