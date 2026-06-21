import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReceiptService } from './receipt.service';
import { CreateReceiptDto, QueryReceiptDto } from './dto/receipt.dto';

@ApiTags('海关回执管理')
@Controller('api/receipts')
export class ReceiptController {
  constructor(private readonly receiptService: ReceiptService) {}

  @Post()
  @ApiOperation({ summary: '创建海关回执（自动同步申报单状态）' })
  async create(@Body() dto: CreateReceiptDto) {
    return this.receiptService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '查询海关回执列表' })
  async findAll(@Query() query: QueryReceiptDto) {
    return this.receiptService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询回执详情' })
  async findOne(@Param('id') id: string) {
    return this.receiptService.findOne(id);
  }

  @Get('by-no/:receiptNo')
  @ApiOperation({ summary: '根据回执号查询' })
  async findByReceiptNo(@Param('receiptNo') receiptNo: string) {
    return this.receiptService.findByReceiptNo(receiptNo);
  }

  @Get('by-declaration/:declarationId')
  @ApiOperation({ summary: '查询申报单关联的所有回执' })
  async findByDeclarationId(@Param('declarationId') declarationId: string) {
    return this.receiptService.findByDeclarationId(declarationId);
  }

  @Get('declaration/:declarationId/return-reasons')
  @ApiOperation({ summary: '查询申报单的所有退单原因（客服查看）' })
  async getReturnReasons(@Param('declarationId') declarationId: string) {
    return this.receiptService.getReturnReasonsByDeclaration(declarationId);
  }
}
