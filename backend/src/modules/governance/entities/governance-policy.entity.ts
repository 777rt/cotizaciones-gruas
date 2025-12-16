import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('governance_policies')
export class GovernancePolicy {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    actionName: string; // e.g., "PRICE_CHANGE", "CONTRACT_APPROVAL", "ASSET_DELETION"

    @Column({ default: false })
    requiresApproval: boolean;

    @Column()
    approverRole: string; // "ADMIN", "FINANCE_MANAGER"

    @Column({ default: true })
    auditEnabled: boolean;

    @UpdateDateColumn()
    updatedAt: Date;
}
