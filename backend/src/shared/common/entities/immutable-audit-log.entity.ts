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

    @Column({ type: 'int' })
    userId: number;

    @Column({ type: 'varchar', length: 255 })
    userName: string;

    @Column({ type: 'varchar', length: 50 })
    resourceType: string;

    @Column({ type: 'varchar', length: 255 })
    resourceId: string;

    @Column({ type: 'json', nullable: true })
    changes: any;

    @Column({ type: 'varchar', length: 45, nullable: true })
    ipAddress: string;

    @Column({ type: 'text', nullable: true })
    userAgent: string;

    @Column({ type: 'json', nullable: true })
    metadata: any;

    // Blockchain-style integrity
    @Column({ type: 'varchar', length: 64 })
    blockHash: string;

    @Column({ type: 'varchar', length: 64 })
    previousHash: string;

    @Column({ type: 'boolean', default: true })
    immutable: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
