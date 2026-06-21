import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto, QueryOrderDto } from './dto/order.dto';

@ApiTags('订单管理')
@Controller('api/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: '创建订单' })
  async create(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: '查询订单列表' })
  async findAll(@Query() query: QueryOrderDto) {
    return this.orderService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID查询订单详情' })
  async findOne(@Param('id') id: string) {
    return this.orderService.findOne(id);
  }

  @Get('by-order-no/:orderNo')
  @ApiOperation({ summary: '根据订单号查询订单详情' })
  async findByOrderNo(@Param('orderNo') orderNo: string) {
    return this.orderService.findByOrderNo(orderNo);
  }

  @Put(':id/status')
  @ApiOperation({ summary: '更新订单状态' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; remark?: string },
  ) {
    if (!body.status) {
      throw new BadRequestException('状态不能为空');
    }
    return this.orderService.updateStatus(id, body.status, body.remark);
  }

  @Put(':id/restricted')
  @ApiOperation({ summary: '标记订单含禁限类商品' })
  async markRestricted(
    @Param('id') id: string,
    @Body() body: { hasRestricted: boolean; detail?: string },
  ) {
    return this.orderService.markRestricted(id, body.hasRestricted, body.detail);
  }

  @Post('import')
  @ApiOperation({ summary: 'Excel导入订单' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('请上传文件');
    }
    return this.orderService.importFromExcel(file);
  }
}
