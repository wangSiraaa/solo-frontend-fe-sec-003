import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ClassificationService } from './classification.service';
import {
  CreateClassificationDto,
  UpdateClassificationDto,
  QueryClassificationDto,
  CheckRestrictedDto,
} from './dto/classification.dto';

@ApiTags('商品归类管理')
@Controller('api/classifications')
export class ClassificationController {
  constructor(private readonly classificationService: ClassificationService) {}

  @Post()
  @ApiOperation({ summary: '创建商品归类' })
  async create(@Body() dto: CreateClassificationDto) {
    return this.classificationService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '查询商品归类列表' })
  async findAll(@Query() query: QueryClassificationDto) {
    return this.classificationService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询商品归类详情' })
  async findOne(@Param('id') id: string) {
    return this.classificationService.findOne(id);
  }

  @Get('sku/:sku')
  @ApiOperation({ summary: '根据SKU查询已确认的商品归类' })
  async findBySku(@Param('sku') sku: string) {
    return this.classificationService.findBySku(sku);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新商品归类' })
  async update(@Param('id') id: string, @Body() dto: UpdateClassificationDto) {
    return this.classificationService.update(id, dto);
  }

  @Put(':id/confirm')
  @ApiOperation({ summary: '确认商品归类（生效）' })
  async confirm(@Param('id') id: string, @Body() body: { confirmedBy: string }) {
    if (!body.confirmedBy) {
      throw new BadRequestException('确认人不能为空');
    }
    return this.classificationService.confirm(id, body.confirmedBy);
  }

  @Put(':id/obsolete')
  @ApiOperation({ summary: '作废商品归类' })
  async obsolete(@Param('id') id: string) {
    return this.classificationService.obsolete(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除商品归类' })
  async remove(@Param('id') id: string) {
    return this.classificationService.remove(id);
  }

  @Post('check-restricted')
  @ApiOperation({ summary: '批量检查商品是否为禁限类' })
  async checkRestricted(@Body() dto: CheckRestrictedDto) {
    return this.classificationService.checkRestricted(dto);
  }

  @Get('validate/hs-code/:hsCode')
  @ApiOperation({ summary: '校验HS编码格式' })
  async validateHsCode(@Param('hsCode') hsCode: string) {
    return this.classificationService.validateHsCode(hsCode);
  }
}
