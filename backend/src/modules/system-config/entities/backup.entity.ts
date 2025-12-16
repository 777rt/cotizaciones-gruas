import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum BackupStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    FAILED = 'failed'
}

export enum BackupType {
    MANUAL = 'manual',
    AUTOMATIC = 'automatic',
    SCHEDULED = 'scheduled'
}

@Entity('backups')
export class Backup {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 255 })
    filename: string;

    @Column({ type: 'varchar', length: 500, nullable: true })
    filepath: string;

    @Column({ type: 'bigint', default: 0 })
    size: number; // Size in bytes

    @Column({
        type: 'enum',
        enum: BackupStatus,
        default: BackupStatus.PENDING
    })
    status: BackupStatus;

    @Column({
        type: 'enum',
        enum: BackupType,
        default: BackupType.MANUAL
    })
    type: BackupType;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'text', nullable: true })
    errorMessage: string;

    @Column({ type: 'int', nullable: true })
    duration: number; // Duration in seconds

    @Column({ type: 'varchar', length: 100, nullable: true })
    createdBy: string;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ type: 'timestamp', nullable: true })
    completedAt: Date;
}
