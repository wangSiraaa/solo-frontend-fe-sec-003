import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TraceService } from './trace.service';

@ApiTags('链路追溯')
@Controller('api/trace')
export class TraceController {
  constructor(private readonly traceService: TraceService) {}

  @Get('order/:orderId')
  @ApiOperation({ summary: '根据订单ID追溯完整链路' })
  async traceByOrderId(@Param('orderId') orderId: string) {
    return this.traceService.traceByOrderId(orderId);
  }

  @Get('order-no/:orderNo')
  @ApiOperation({ summary: '根据订单号追溯完整链路' })
  async traceByOrderNo(@Param('orderNo') orderNo: string) {
    return this.traceService.traceByOrderNo(orderNo);
  }

  @Get('declaration/:declarationId')
  @ApiOperation({ summary: '根据申报单ID追溯完整链路' })
  async traceByDeclarationId(@Param('declarationId') declarationId: string) {
    return this.traceService.traceByDeclarationId(declarationId);
  }

  @Get('declaration-no/:declarationNo')
  @ApiOperation({ summary: '根据申报单号追溯完整链路' })
  async traceByDeclarationNo(@Param('declarationNo') declarationNo: string) {
    return this.traceService.traceByDeclarationNo(declarationNo);
  }

  @Get('receipt/:receiptId')
  @ApiOperation({ summary: '根据回执ID追溯完整链路' })
  async traceByReceiptId(@Param('receiptId') receiptId: string) {
    return this.traceService.traceByReceiptId(receiptId);
  }

  @Get('receipt-no/:receiptNo')
  @ApiOperation({ summary: '根据回执号追溯完整链路' })
  async traceByReceiptNo(@Param('receiptNo') receiptNo: string) {
    return this.traceService.traceByReceiptNo(receiptNo);
  }

  @Get('sku/:sku')
  @ApiOperation({ summary: '根据商品SKU追溯归类和申报历史' })
  async traceBySku(@Param('sku') sku: string) {
    return this.traceService.traceBySku(sku);
  }
}
