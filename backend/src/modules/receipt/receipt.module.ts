import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReceiptController } from './receipt.controller';
import { ReceiptService } from './receipt.service';
import { CustomsReceipt, CustomsReceiptSchema } from './schemas/customs-receipt.schema';
import { DeclarationModule } from '../declaration/declaration.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: CustomsReceipt.name, schema: CustomsReceiptSchema }]),
    DeclarationModule,
  ],
  controllers: [ReceiptController],
  providers: [ReceiptService],
  exports: [ReceiptService, MongooseModule],
})
export class ReceiptModule {}
