import { Module } from '@nestjs/common';
import { TraceController } from './trace.controller';
import { TraceService } from './trace.service';
import { OrderModule } from '../order/order.module';
import { DeclarationModule } from '../declaration/declaration.module';
import { ReceiptModule } from '../receipt/receipt.module';
import { ClassificationModule } from '../classification/classification.module';

@Module({
  imports: [OrderModule, DeclarationModule, ReceiptModule, ClassificationModule],
  controllers: [TraceController],
  providers: [TraceService],
  exports: [TraceService],
})
export class TraceModule {}
