import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { DeclarationItem } from './declaration-item.entity';

@Entity('declarations')
export class Declaration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'declaration_no', nullable: false })
  @Index({ unique: true })
  declarationNo: string;

  @Column({ name: 'order_id', nullable: false })
  @Index()
  orderId: string;

  @Column({ name: 'order_no', nullable: false })
  @Index()
  orderNo: string;

  @Column({ name: 'version', type: 'int', default: 1 })
  version: number;

  @Column({ name: 'parent_declaration_id', nullable: true })
  parentDeclarationId: string;

  @Column({ name: 'declaration_type', default: 'normal' })
  declarationType: 'normal' | 'redeclare';

  @Column({ name: 'ie_flag', default: 'E' })
  ieFlag: 'I' | 'E';

  @Column({ name: 'declarant_code', nullable: true })
  declarantCode: string;

  @Column({ name: 'declarant_name', nullable: true })
  declarantName: string;

  @Column({ name: 'trade_mode', default: '9610' })
  tradeMode: string;

  @Column({ name: 'customs_code', nullable: true })
  customsCode: string;

  @Column({ name: 'port_code', nullable: true })
  portCode: string;

  @Column({ name: 'transport_mode', nullable: true })
  transportMode: string;

  @Column({ name: 'destination_country', nullable: true })
  destinationCountry: string;

  @Column({ name: 'total_value', type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalValue: number;

  @Column({ name: 'currency', default: 'USD' })
  currency: string;

  @Column({ name: 'total_gross_weight', type: 'decimal', precision: 15, scale: 3, nullable: true })
  totalGrossWeight: number;

  @Column({ name: 'total_net_weight', type: 'decimal', precision: 15, scale: 3, nullable: true })
  totalNetWeight: number;

  @Column({ name: 'total_package_count', type: 'int', default: 0 })
  totalPackageCount: number;

  @Column({
    name: 'status',
    type: 'varchar',
    default: 'draft',
  })
  @Index()
  status:
    | 'draft'
    | 'reviewing'
    | 'submitted'
    | 'accepted'
    | 'returned'
    | 'cleared'
    | 'locked'
    | 'obsolete';

  @Column({ name: 'is_locked', default: false })
  isLocked: boolean;

  @Column({ name: 'lock_reason', nullable: true })
  lockReason: string;

  @Column({ name: 'lock_time', type: 'timestamp', nullable: true })
  lockTime: Date;

  @Column({ name: 'has_restricted_items', default: false })
  hasRestrictedItems: boolean;

  @Column({ name: 'restricted_items_detail', type: 'text', nullable: true })
  restrictedItemsDetail: string;

  @Column({ name: 'difference_note', type: 'text', nullable: true })
  differenceNote: string;

  @Column({ name: 'submitted_by', nullable: true })
  submittedBy: string;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  submittedAt: Date;

  @Column({ name: 'accepted_by', nullable: true })
  acceptedBy: string;

  @Column({ name: 'accepted_at', type: 'timestamp', nullable: true })
  acceptedAt: Date;

  @Column({ name: 'returned_by', nullable: true })
  returnedBy: string;

  @Column({ name: 'returned_at', type: 'timestamp', nullable: true })
  returnedAt: Date;

  @Column({ name: 'return_reason', type: 'text', nullable: true })
  returnReason: string;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @Column({ name: 'remark', nullable: true })
  remark: string;

  @OneToMany(() => DeclarationItem, (item) => item.declaration, {
    cascade: true,
    eager: true,
  })
  items: DeclarationItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
