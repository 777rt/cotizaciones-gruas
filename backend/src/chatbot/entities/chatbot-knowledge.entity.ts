import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('chatbot_knowledge')
export class ChatbotKnowledge {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text', comment: 'Palabras clave separadas por comas' })
    keywords: string;

    @Column({ type: 'text' })
    answer: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    context: string;

    @Column({ name: 'action_label', type: 'varchar', length: 50, nullable: true })
    actionLabel: string;

    @Column({ name: 'action_route', type: 'varchar', length: 200, nullable: true })
    actionRoute: string;

    @Column({ name: 'usage_count', default: 0 })
    usageCount: number;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
