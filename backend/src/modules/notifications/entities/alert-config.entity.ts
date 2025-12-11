import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { TriggerSource } from './system-alert.entity';

@Entity('alert_configs')
export class AlertConfig {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'user_id' })
    userId: number;

    @Column({ name: 'trigger_source' })
    triggerSource: TriggerSource;

    @Column({ name: 'email_enabled', default: true })
    emailEnabled: boolean;

    @Column({ name: 'sms_enabled', default: false })
    smsEnabled: boolean;

    @Column({ name: 'in_app_enabled', default: true })
    inAppEnabled: boolean;

    @Column({ default: 'daily' })
    frequency: string;
}
