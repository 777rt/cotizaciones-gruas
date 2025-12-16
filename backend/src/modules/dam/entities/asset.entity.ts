import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('assets')
export class Asset {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    filename: string;

    @Column()
    type: string; // mime type

    @Column()
    size: number; // bytes

    @Column()
    url: string;

    @Column({ default: 'root' })
    folder: string;

    @Column({ nullable: true })
    dimensions: string; // e.g., '1920x1080'

    @Column({ type: 'simple-array', nullable: true })
    tags: string[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
