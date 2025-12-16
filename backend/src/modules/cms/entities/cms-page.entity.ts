import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('cms_pages')
export class CmsPage {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    title: string;

    @Column({ unique: true })
    slug: string;

    @Column('text', { nullable: true })
    content: string;

    @Column({ default: 'standard' })
    layout: string;

    @Column({ default: 'es' })
    language: string;

    @Column({ default: 'draft' }) // draft, published
    status: string;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
