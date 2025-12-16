import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

export enum CostType {
    FIXED = 'FIXED', // Depreciación, Seguros, Salarios Fijos
    VARIABLE = 'VARIABLE' // Combustible, Logística, Montaje
}

export enum CostMethodology {
    DIRECT = 'DIRECT', // Gasto real directo
    STANDARD = 'STANDARD', // Costo estándar predefinido
    ACTIVITY_BASED = 'ABC' // Basado en actividad
}

@Entity('cost_definitions')
export class CostDefinition {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string; // "Hora Técnico Estándar", "Seguro Grúa A4"

    @Column({
        type: 'enum',
        enum: CostType,
        default: CostType.FIXED
    })
    type: CostType;

    @Column('decimal', { precision: 10, scale: 2 })
    value: number;

    @Column()
    unit: string; // "USD/hr", "CLP/km", "%"

    @Column({
        type: 'enum',
        enum: CostMethodology,
        default: CostMethodology.STANDARD
    })
    methodology: CostMethodology;

    @Column({ nullable: true })
    description: string;

    @CreateDateColumn()
    updatedAt: Date;
}
