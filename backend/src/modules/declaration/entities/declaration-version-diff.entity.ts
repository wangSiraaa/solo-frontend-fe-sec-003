import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export interface FieldDiff {
  field: string;
  fieldName: string;
  oldValue: any;
  newValue: any;
  changeType: 'added' | 'modified' | 'deleted';
}

@Entity('declaration_version_diffs')
export class DeclarationVersionDiff {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'declaration_id', nullable: false })
  @Index()
  declarationId: string;

  @Column({ name: 'declaration_no', nullable: false })
  declarationNo: string;

  @Column({ name: 'old_version', type: 'int', nullable: false })
  oldVersion: number;

  @Column({ name: 'new_version', type: 'int', nullable: false })
  newVersion: number;

  @Column({ name: 'old_declaration_id', nullable: true })
  oldDeclarationId: string;

  @Column({ name: 'new_declaration_id', nullable: true })
  newDeclarationId: string;

  @Column({ type: 'jsonb', name: 'head_diffs', nullable: true })
  headDiffs: FieldDiff[];

  @Column({ type: 'jsonb', name: 'items_added', nullable: true })
  itemsAdded: any[];

  @Column({ type: 'jsonb', name: 'items_deleted', nullable: true })
  itemsDeleted: any[];

  @Column({ type: 'jsonb', name: 'items_modified', nullable: true })
  itemsModified: Array<{
    lineNo: number;
    sku: string;
    diffs: FieldDiff[];
  }>;

  @Column({ type: 'text', name: 'difference_note', nullable: true })
  differenceNote: string;

  @Column({
    name: 'reason_type',
    type: 'varchar',
    nullable: true,
  })
  reasonType: 'redeclare' | 'correction' | 'supplement' | 'other';

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  @Index()
  createdAt: Date;
}
