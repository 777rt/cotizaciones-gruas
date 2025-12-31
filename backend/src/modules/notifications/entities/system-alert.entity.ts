import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum AlertType {
    CRITICAL = 'critical',
    WARNING = 'warning',
    INFO = 'info',
}

export enum TriggerSource {
    LICENSE = 'license',
    SECURITY = 'security',
    SYSTEM = 'system',
    TRANSACTION = 'transaction',
    LOGIN = 'login',
    ANALYTICS = 'analytics',
    IOT = 'iot',
}

@Entity('system_alerts')
export class SystemAlert {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: AlertType,
        default: AlertType.INFO,
    })
    type: AlertType;

    @Column()
    title: string;

    @Column('text')
    message: string;

    @Column({ name: 'is_read', default: false })
    isRead: boolean;

    @Column({
        type: 'enum',
        enum: TriggerSource,
        default: TriggerSource.SYSTEM,
        name: 'trigger_source'
    })
    triggerSource: TriggerSource;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
