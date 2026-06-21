import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export interface DeclarationElement {
  key: string;
  name: string;
  value: string;
  required?: boolean;
}

@Entity('product_classifications')
export class ProductClassification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_sku', nullable: false })
  @Index()
  productSku: string;

  @Column({ name: 'product_name', nullable: false })
  productName: string;

  @Column({ name: 'product_name_en', nullable: true })
  productNameEn: string;

  @Column({ name: 'hs_code', nullable: false, length: 20 })
  @Index()
  hsCode: string;

  @Column({ name: 'hs_code_description', nullable: true })
  hsCodeDescription: string;

  @Column({ name: 'unit_1', nullable: true })
  unit1: string;

  @Column({ name: 'unit_2', nullable: true })
  unit2: string;

  @Column({ name: 'tax_rate', type: 'decimal', precision: 10, scale: 4, nullable: true })
  taxRate: number;

  @Column({ name: 'is_restricted', default: false })
  isRestricted: boolean;

  @Column({ name: 'restricted_reason', nullable: true })
  restrictedReason: string;

  @Column({ name: 'restricted_type', nullable: true })
  restrictedType: string;

  @Column({ name: 'requires_license', default: false })
  requiresLicense: boolean;

  @Column({ name: 'license_type', nullable: true })
  licenseType: string;

  @Column({ type: 'jsonb', name: 'declaration_elements', nullable: true })
  declarationElements: DeclarationElement[];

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

  @Column({ name: 'origin_country', nullable: true })
  originCountry: string;

  @Column({
    name: 'status',
    type: 'varchar',
    default: 'draft',
  })
  status: 'draft' | 'confirmed' | 'obsolete';

  @Column({ name: 'confirmed_by', nullable: true })
  confirmedBy: string;

  @Column({ name: 'confirmed_at', type: 'timestamp', nullable: true })
  confirmedAt: Date;

  @Column({ name: 'version', type: 'int', default: 1 })
  version: number;

  @Column({ name: 'remark', nullable: true })
  remark: string;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
