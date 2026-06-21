import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DeclarationService } from './declaration.service';
import {
  CreateDeclarationDto,
  UpdateDeclarationDto,
  RedeclareDto,
  SubmitDeclarationDto,
  QueryDeclarationDto,
  GenerateFromOrderDto,
} from './dto/declaration.dto';

@ApiTags('申报单管理')
@Controller('api/declarations')
export class DeclarationController {
  constructor(private readonly declarationService: DeclarationService) {}

  @Post('generate-from-order')
  @ApiOperation({ summary: '根据订单自动生成申报单草稿' })
  async generateFromOrder(@Body() dto: GenerateFromOrderDto) {
    return this.declarationService.generateFromOrder(dto);
  }

  @Post()
  @ApiOperation({ summary: '创建申报单' })
  async create(@Body() dto: CreateDeclarationDto) {
    return this.declarationService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '查询申报单列表' })
  async findAll(@Query() query: QueryDeclarationDto) {
    return this.declarationService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询申报单详情' })
  async findOne(@Param('id') id: string) {
    return this.declarationService.findOne(id);
  }

  @Get('by-no/:declarationNo')
  @ApiOperation({ summary: '根据申报单号查询' })
  async findByDeclarationNo(@Param('declarationNo') declarationNo: string) {
    return this.declarationService.findByDeclarationNo(declarationNo);
  }

  @Get('by-order/:orderId')
  @ApiOperation({ summary: '查询订单关联的所有申报单' })
  async findByOrderId(@Param('orderId') orderId: string) {
    return this.declarationService.findByOrderId(orderId);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新申报单' })
  async update(@Param('id') id: string, @Body() dto: UpdateDeclarationDto) {
    return this.declarationService.update(id, dto);
  }

  @Put(':id/submit')
  @ApiOperation({ summary: '提交申报单' })
  async submit(@Param('id') id: string, @Body() dto: SubmitDeclarationDto) {
    return this.declarationService.submit(id, dto);
  }

  @Put(':id/return')
  @ApiOperation({ summary: '标记申报单为海关退单并锁定' })
  async handleReturn(
    @Param('id') id: string,
    @Body() body: { returnReason: string; returnedBy?: string },
  ) {
    if (!body.returnReason) {
      throw new BadRequestException('退单原因不能为空');
    }
    return this.declarationService.handleReturn(id, body.returnReason, body.returnedBy);
  }

  @Put(':id/lock')
  @ApiOperation({ summary: '手动锁定申报单' })
  async lock(@Param('id') id: string, @Body() body: { reason: string }) {
    if (!body.reason) {
      throw new BadRequestException('锁定原因不能为空');
    }
    return this.declarationService.lock(id, body.reason);
  }

  @Post(':id/redeclare')
  @ApiOperation({ summary: '重新申报（保留差异说明）' })
  async redeclare(@Param('id') id: string, @Body() dto: RedeclareDto) {
    if (!dto.differenceNote) {
      throw new BadRequestException('差异说明不能为空');
    }
    return this.declarationService.redeclare(id, dto);
  }

  @Get(':id/version-history')
  @ApiOperation({ summary: '查询申报单版本历史（差异记录）' })
  async getVersionHistory(@Param('id') id: string) {
    return this.declarationService.getVersionHistory(id);
  }

  @Get('version-diff/:diffId')
  @ApiOperation({ summary: '查询版本差异详情' })
  async getDiff(@Param('diffId') diffId: string) {
    return this.declarationService.getDiff(diffId);
  }

  @Put(':id/accept')
  @ApiOperation({ summary: '标记申报单海关已接受' })
  async accept(
    @Param('id') id: string,
    @Body() body: { acceptedBy?: string } = {},
  ) {
    return this.declarationService.accept(id, body.acceptedBy);
  }

  @Put(':id/clear')
  @ApiOperation({ summary: '标记申报单已通关' })
  async clear(@Param('id') id: string) {
    return this.declarationService.clear(id);
  }
}
