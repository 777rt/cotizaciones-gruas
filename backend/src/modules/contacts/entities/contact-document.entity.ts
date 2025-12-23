import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Contact } from './contact.entity';

@Entity('contactos_documentos')
export class ContactDocument {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    nombre: string; // Ej: 'Examen Altura', 'Carnet Rigger'

    @Column()
    url: string; // Link al archivo

    @Column({ type: 'date', nullable: true })
    fecha_vencimiento: Date; // Para alertas

    @Column({ default: 'vigente' })
    estado: string; // 'vigente', 'vencido', 'por_vencer'

    @CreateDateColumn()
    created_at: Date;

    @ManyToOne(() => Contact, contact => contact.documentos, { onDelete: 'CASCADE' })
    contacto: Contact;
}
