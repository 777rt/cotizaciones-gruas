import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('network_config')
export class NetworkConfig {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'int', default: 3000 })
    backendPort: number;

    @Column({ type: 'int', default: 4200 })
    frontendPort: number;

    @Column({ type: 'boolean', default: true })
    corsEnabled: boolean;

    @Column({ type: 'text', default: 'http://localhost:4200' })
    corsOrigins: string;

    @Column({ type: 'varchar', length: 50, default: '/api/v1' })
    apiPrefix: string;

    @Column({ type: 'boolean', default: true })
    rateLimitEnabled: boolean;

    @Column({ type: 'int', default: 100 })
    rateLimitMax: number;

    @Column({ type: 'int', default: 15 })
    rateLimitWindow: number;

    @Column({ type: 'boolean', default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
