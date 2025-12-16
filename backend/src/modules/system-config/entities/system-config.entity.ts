import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

export enum ConfigScope {
    DEFAULT = 'default',
    WEBSITE = 'website',
    STORE = 'store',
}

@Entity('system_config')
@Unique(['key', 'scope', 'scopeId'])
export class SystemConfig {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    key: string;

    @Column('text')
    value: string; // JSON stringified value

    @Column({
        type: 'enum',
        enum: ConfigScope,
        default: ConfigScope.DEFAULT
    })
    scope: ConfigScope;

    @Column({ name: 'scope_id', default: 0 })
    scopeId: number;

    @Column()
    category: string; // 'security', 'infrastructure', 'marketing', 'global'

    @Column({ nullable: true })
    description: string;
}
