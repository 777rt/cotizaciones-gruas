import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('integration_logs')
export class IntegrationLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    systemName: string;

    @Column()
    action: string; // "SYNC_STOCK", "PUSH_ORDER"

    @Column()
    status: string; // "SUCCESS", "FAILURE"

    @Column('text', { nullable: true })
    details: string;

    @Column('int', { nullable: true })
    latencyMs: number;

    @CreateDateColumn()
    timestamp: Date;
}
