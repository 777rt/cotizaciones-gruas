import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('integration_config')
export class IntegrationConfig {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    systemName: string; // e.g., "SAP S/4HANA", "Salesforce", "WMS"

    @Column()
    endpointUrl: string;

    @Column({ default: 'REST' })
    type: string; // REST, SOAP, GRAPHQL

    @Column({ default: true })
    isActive: boolean;

    @Column('int', { default: 300 })
    syncIntervalSeconds: number;

    @Column({ nullable: true })
    lastSyncStatus: string; // "SUCCESS", "ERROR"

    @UpdateDateColumn()
    lastSyncAt: Date;
}
