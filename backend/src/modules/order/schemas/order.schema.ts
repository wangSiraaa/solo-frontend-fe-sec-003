import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrderDocument = Order & Document;

export interface OrderItem {
  sku: string;
  name: string;
  nameEn?: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  weight?: number;
  brand?: string;
  model?: string;
  specification?: string;
  material?: string;
  usage?: string;
}

export interface OrderReceiver {
  name: string;
  phone: string;
  country: string;
  province?: string;
  city?: string;
  address: string;
  zipCode?: string;
}

@Schema({ timestamps: true, collection: 'orders' })
export class Order {
  @Prop({ required: true, unique: true, index: true })
  orderNo: string;

  @Prop({ required: true })
  platform: string;

  @Prop({ required: true })
  shopName: string;

  @Prop({ type: Object, required: true })
  receiver: OrderReceiver;

  @Prop({ type: [{ type: Object }], required: true })
  items: OrderItem[];

  @Prop({ required: true })
  totalAmount: number;

  @Prop({ required: true })
  currency: string;

  @Prop()
  orderDate: Date;

  @Prop({
    type: String,
    enum: ['pending', 'processing', 'declared', 'returned', 'completed'],
    default: 'pending',
  })
  status: string;

  @Prop({ type: Object })
  rawData: Record<string, any>;

  @Prop({ default: false })
  hasRestrictedItems: boolean;

  @Prop()
  remark?: string;

  @Prop()
  importedBy?: string;

  @Prop()
  createdAt: Date;

  @Prop()
  updatedAt: Date;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
