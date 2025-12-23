
import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, JoinTable, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum TipoDatoCaracteristica {
    NUMERICO = 'NUMERICO',
    CARACTER = 'CARACTER',
    FECHA = 'FECHA',
}

@Entity('clases_tecnicas')
export class ClaseTecnica {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'nombre', length: 100 })
    nombre: string;

    @Column({ name: 'tipo_clase_sap', length: 10, default: '002' })
    tipoClaseSap: string; // 002 for Equipment

    @ManyToMany(() => Caracteristica)
    @JoinTable({
        name: 'clase_caracteristicas',
        joinColumn: { name: 'clase_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'caracteristica_id', referencedColumnName: 'id' }
    })
    caracteristicas: Caracteristica[];
}

@Entity('caracteristicas')
export class Caracteristica {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'codigo', length: 30, unique: true }) // SAP CHARACT Code
    codigo: string;

    @Column({ name: 'descripcion', length: 100 })
    descripcion: string;

    @Column({
        type: 'enum',
        enum: TipoDatoCaracteristica,
        default: TipoDatoCaracteristica.CARACTER
    })
    tipoDato: TipoDatoCaracteristica;

    @Column({ name: 'unidad_medida', length: 10, nullable: true })
    unidadMedida: string; // m, kg, ton

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}
