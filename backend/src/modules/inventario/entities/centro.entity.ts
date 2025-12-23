
import { Entity, Column, PrimaryGeneratedColumn, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Almacen } from './almacen.entity';

@Entity('centros')
export class Centro {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ name: 'codigo', length: 4, unique: true }) // SAP Plant Code (e.g., 1000)
    codigo: string;

    @Column({ length: 100 })
    nombre: string;

    @Column({ length: 255, nullable: true })
    direccion: string;

    @OneToMany(() => Almacen, (almacen) => almacen.centro)
    almacenes: Almacen[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
