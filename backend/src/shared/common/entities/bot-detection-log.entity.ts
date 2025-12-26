import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

@Entity('bot_detection_logs')
@Index(['ipAddress'])
@Index(['createdAt'])
export class BotDetectionLog {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 45 })
    ipAddress: string;

    @Column({ type: 'text', nullable: true })
    userAgent: string;

    @Column({ type: 'varchar', length: 100 })
    detectionReason: string;

    @Column({ type: 'timestamp', nullable: true })
    blockedUntil: Date;

    @CreateDateColumn()
    createdAt: Date;
}
