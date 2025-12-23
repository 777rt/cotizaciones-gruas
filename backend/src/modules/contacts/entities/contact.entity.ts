import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, JoinTable, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Client } from '../../clients/entities/client.entity';
import { Cuenta } from '../../cuentas/entities/cuenta.entity';
import { ContactInteraction } from './contact-interaction.entity';
import { ContactDocument } from './contact-document.entity';

export enum ContactRole {
    ADMINISTRADOR_OBRA = 'Administrador de Obra',
    JEFE_TERRENO = 'Jefe de Terreno',
    PREVENCIONISTA = 'Prevencionista de Riesgos',
    RIGGER = 'Rigger / Señalero',
    ADQUISICIONES = 'Encargado de Adquisiciones',
    OTRO = 'Otro'
}

@Entity('contactos')
export class Contact {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nombre: string;

    @Column()
    apellido: string;

    @Column({
        type: 'enum',
        enum: ContactRole,
        default: ContactRole.OTRO
    })
    cargo: ContactRole;

    @Column({ nullable: true })
    telefono: string; // Celular

    @Column({ nullable: true })
    email: string;

    @Column({ type: 'date', nullable: true })
    fecha_nacimiento: Date;

    @Column({ default: 'activo' })
    estado: string; // 'activo', 'inactivo'

    @Column({ type: 'text', nullable: true })
    notas_generales: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    // Relaciones

    @ManyToOne(() => Client, client => client.contactos, { onDelete: 'CASCADE' })
    cliente: Client;

    @ManyToMany(() => Cuenta)
    @JoinTable({
        name: 'contacto_cuentas',
        joinColumn: { name: 'contacto_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'cuenta_id', referencedColumnName: 'id' }
    })
    cuentas: Cuenta[];

    @OneToMany(() => ContactInteraction, interaction => interaction.contacto)
    interacciones: ContactInteraction[];

    @OneToMany(() => ContactDocument, doc => doc.contacto)
    documentos: ContactDocument[];
}
