import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CustomsReceiptDocument = CustomsReceipt & Document;

export interface ReturnReason {
  code: string;
  message: string;
  field?: string;
  suggestion?: string;
}

@Schema({ timestamps: true, collection: 'customs_receipts' })
export class CustomsReceipt {
  @Prop({ required: true, index: true })
  declarationId: string;

  @Prop({ required: true, index: true })
  declarationNo: string;

  @Prop({ required: true })
  declarationVersion: number;

  @Prop({ required: true, unique: true })
  receiptNo: string;

  @Prop({
    type: String,
    enum: ['accepted', 'returned', 'cleared', 'inspection'],
    required: true,
  })
  status: string;

  @Prop()
  customsOffice?: string;

  @Prop()
  customsOfficer?: string;

  @Prop()
  receiptDate: Date;

  @Prop({ type: [{ type: Object }] })
  returnReasons?: ReturnReason[];

  @Prop()
  totalReturnedItems?: number;

  @Prop()
  totalClearedItems?: number;

  @Prop({ type: Object })
  rawReceipt: Record<string, any>;

  @Prop()
  remark?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const CustomsReceiptSchema = SchemaFactory.createForClass(CustomsReceipt);
