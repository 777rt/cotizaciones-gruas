import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Contact } from './contact.entity';
import { User } from '../../users/user.entity';

export enum InteractionType {
    LLAMADA = 'Llamada',
    VISITA = 'Visita a Obra',
    CORREO = 'Correo Electrónico',
    WHATSAPP = 'WhatsApp',
    REUNION = 'Reunión',
    OTRO = 'Otro'
}

@Entity('contactos_interacciones')
export class ContactInteraction {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: InteractionType,
        default: InteractionType.LLAMADA
    })
    tipo: InteractionType;

    @Column({ type: 'text' })
    detalle: string; // Nota de lo que se habló

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    fecha: Date;

    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => Contact, contact => contact.interacciones, { onDelete: 'CASCADE' })
    contacto: Contact;

    @ManyToOne(() => User, { nullable: true })
    usuario: User; // Quién hizo la interacción
}
