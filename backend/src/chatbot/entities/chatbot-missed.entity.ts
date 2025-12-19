import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('chatbot_missed_questions')
export class ChatbotMissedQuestion {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text' })
    question: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    context: string;

    @Column({ default: 1 })
    frequency: number;

    @Column({ type: 'enum', enum: ['pending', 'resolved', 'ignored'], default: 'pending' })
    status: string;

    @CreateDateColumn({ name: 'last_asked_at' })
    lastAskedAt: Date;
}
