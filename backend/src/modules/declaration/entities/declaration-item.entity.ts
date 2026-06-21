import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Declaration } from './declaration.entity';

export interface DeclarationElement {
  key: string;
  name: string;
  value: string;
}

@Entity('declaration_items')
export class DeclarationItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'declaration_id', nullable: false })
  @Index()
  declarationId: string;

  @ManyToOne(() => Declaration, (declaration) => declaration.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'declaration_id' })
  declaration: Declaration;

  @Column({ name: 'line_no', type: 'int', default: 1 })
  lineNo: number;

  @Column({ name: 'product_sku', nullable: false })
  productSku: string;

  @Column({ name: 'product_name', nullable: false })
  productName: string;

  @Column({ name: 'product_name_en', nullable: true })
  productNameEn: string;

  @Column({ name: 'hs_code', nullable: false })
  hsCode: string;

  @Column({ name: 'hs_code_description', nullable: true })
  hsCodeDescription: string;

  @Column({ name: 'classification_id', nullable: true })
  classificationId: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  quantity: number;

  @Column({ name: 'unit_1', nullable: true })
  unit1: string;

  @Column({ type: 'decimal', precision: 15, scale: 4, nullable: true })
  quantity2: number;

  @Column({ name: 'unit_2', nullable: true })
  unit2: string;

  @Column({ type: 'decimal', precision: 15, scale: 4, default: 0 })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalPrice: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ name: 'origin_country', nullable: true })
  originCountry: string;

  @Column({ type: 'decimal', precision: 15, scale: 3, nullable: true })
  grossWeight: number;

  @Column({ type: 'decimal', precision: 15, scale: 3, nullable: true })
  netWeight: number;

  @Column({ name: 'brand', nullable: true })
  brand: string;

  @Column({ name: 'model', nullable: true })
  model: string;

  @Column({ name: 'specification', nullable: true })
  specification: string;

  @Column({ name: 'material', nullable: true })
  material: string;

  @Column({ name: 'usage', nullable: true })
  usage: string;

  @Column({ name: 'is_restricted', default: false })
  isRestricted: boolean;

  @Column({ name: 'restricted_reason', nullable: true })
  restrictedReason: string;

  @Column({ type: 'jsonb', name: 'declaration_elements', nullable: true })
  declarationElements: DeclarationElement[];

  @Column({ name: 'item_status', default: 'valid' })
  itemStatus: 'valid' | 'warning' | 'error';

  @Column({ name: 'status_message', nullable: true })
  statusMessage: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
