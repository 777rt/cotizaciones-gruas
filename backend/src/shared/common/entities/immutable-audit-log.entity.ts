import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('immutable_audit_logs')
@Index(['userId'])
@Index(['action'])
@Index(['resourceType', 'resourceId'])
@Index(['createdAt'])
@Index(['blockHash'], { unique: true })
export class ImmutableAuditLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 100 })
    action: string;

    @Column({ name: 'user_id', type: 'int' })
    userId: number;

    @Column({ name: 'user_name', type: 'varchar', length: 255 })
    userName: string;

    @Column({ name: 'resource_type', type: 'varchar', length: 50 })
    resourceType: string;

    @Column({ name: 'resource_id', type: 'varchar', length: 255 })
    resourceId: string;

    @Column({ type: 'json', nullable: true })
    changes: any;

    @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
    ipAddress: string;

    @Column({ name: 'user_agent', type: 'text', nullable: true })
    userAgent: string;

    @Column({ type: 'json', nullable: true })
    metadata: any;

    // Blockchain-style integrity
    @Column({ name: 'block_hash', type: 'varchar', length: 64 })
    blockHash: string;

    @Column({ name: 'previous_hash', type: 'varchar', length: 64 })
    previousHash: string;

    @Column({ type: 'boolean', default: true })
    immutable: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
