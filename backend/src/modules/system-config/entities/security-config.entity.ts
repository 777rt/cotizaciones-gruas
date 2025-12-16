import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('security_config')
export class SecurityConfig {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'boolean', default: true })
    firewallEnabled: boolean;

    @Column({ type: 'boolean', default: true })
    autoBackupEnabled: boolean;

    @Column({ type: 'int', default: 24 })
    autoBackupInterval: number; // Hours

    @Column({ type: 'int', default: 30 })
    backupRetentionDays: number;

    @Column({ type: 'boolean', default: true })
    twoFactorEnabled: boolean;

    @Column({ type: 'boolean', default: true })
    auditLogEnabled: boolean;

    @Column({ type: 'int', default: 90 })
    auditLogRetentionDays: number;

    @Column({ type: 'boolean', default: true })
    encryptionEnabled: boolean;

    @Column({ type: 'boolean', default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ type: 'timestamp', nullable: true })
    lastBackupAt: Date;

    @Column({ type: 'timestamp', nullable: true })
    nextBackupAt: Date;
}
