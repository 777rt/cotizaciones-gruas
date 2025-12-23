
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum TipoCatalogo {
    SINTOMA = 'SINTOMA', // Problema reportado
    CAUSA = 'CAUSA',     // Causa Raíz
    PART = 'PARTE',      // Parte del objeto afectada
    ACTIVIDAD = 'ACTIVIDAD' // Acción tomada
}

@Entity('catalogos_fallas')
export class CatalogoFalla {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({
        type: 'enum',
        enum: TipoCatalogo,
        default: TipoCatalogo.SINTOMA
    })
    tipo: TipoCatalogo;

    @Column({ name: 'grupo_codigos', length: 10 })
    grupoCodigos: string; // SAP Code Group

    @Column({ name: 'codigo', length: 10 })
    codigo: string; // SAP Code

    @Column({ length: 100 })
    descripcion: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
