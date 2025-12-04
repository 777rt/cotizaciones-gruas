import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, RelationId } from 'typeorm';
import { User } from '../../users/user.entity';

@Entity('clientes')
export class Client {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, length: 12 })
    rut: string;

    @Column({ name: 'nombre_fantasia', length: 150 })
    nombreFantasia: string;

    @Column({ name: 'razon_social', length: 150 })
    razonSocial: string;

    @Column({ length: 100, nullable: true })
    giro: string;

    @Column({ length: 150, nullable: true })
    email: string;

    @Column({ length: 20, nullable: true })
    telefono: string;

    @Column({ length: 200, nullable: true })
    direccion: string;

    @Column({ length: 100, nullable: true })
    comuna: string;

    @Column({ length: 100, nullable: true })
    ciudad: string;

    @Column({ length: 100, nullable: true })
    region: string;

    // Contacto Principal
    @Column({ name: 'contacto_nombre', length: 100, nullable: true })
    contactoNombre: string;

    @Column({ name: 'contacto_email', length: 150, nullable: true })
    contactoEmail: string;

    @Column({ name: 'contacto_telefono', length: 20, nullable: true })
    contactoTelefono: string;

    @Column({
        type: 'enum',
        enum: ['activo', 'inactivo', 'bloqueado'],
        default: 'activo'
    })
    estado: string;

    // Auditoría - IDs directos (cargados vía RelationId)
    @RelationId((client: Client) => client.creadoPor)
    creadoPorId: number;

    @RelationId((client: Client) => client.actualizadoPor)
    actualizadoPorId: number;

    // Relaciones para cargar datos y persistir
    @ManyToOne(() => User)
    @JoinColumn({ name: 'creado_por' })
    creadoPor?: User;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'actualizado_por' })
    actualizadoPor?: User;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
