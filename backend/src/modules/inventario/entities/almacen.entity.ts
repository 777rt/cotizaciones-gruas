
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Centro } from './centro.entity';

@Entity('almacenes')
export class Almacen {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'codigo', length: 4 }) // SAP Storage Location (e.g., 0001)
    codigo: string;

    @Column({ length: 100 })
    nombre: string;

    @Column({ name: 'centro_id' })
    centroId: number;

    @ManyToOne(() => Centro, (centro) => centro.almacenes)
    @JoinColumn({ name: 'centro_id' })
    centro: Centro;

    @Column({ name: 'es_reservado', default: false }) // Indicates if stock here is "Soft Reserved" or similar logic? Actually stock is usually unrestricted/blocked/quality.
    esReservado: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
