import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from './schemas/order.schema';
import { CreateOrderDto, QueryOrderDto, ImportResultDto } from './dto/order.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class OrderService {
  constructor(@InjectModel(Order.name) private orderModel: Model<OrderDocument>) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const existing = await this.orderModel.findOne({ orderNo: createOrderDto.orderNo });
    if (existing) {
      throw new BadRequestException(`订单号 ${createOrderDto.orderNo} 已存在`);
    }

    const createdOrder = new this.orderModel({
      ...createOrderDto,
      importedBy: 'system',
      orderDate: createOrderDto.orderDate || new Date(),
    });
    return createdOrder.save();
  }

  async findAll(query: QueryOrderDto): Promise<{ data: Order[]; total: number; page: number; pageSize: number }> {
    const { orderNo, platform, status, shopName, page = 1, pageSize = 20, startDate, endDate } = query;
    const filter: any = {};

    if (orderNo) filter.orderNo = { $regex: orderNo, $options: 'i' };
    if (platform) filter.platform = platform;
    if (status) filter.status = status;
    if (shopName) filter.shopName = { $regex: shopName, $options: 'i' };

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      this.orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).exec(),
      this.orderModel.countDocuments(filter).exec(),
    ]);

    return { data, total, page, pageSize };
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`订单不存在: ${id}`);
    }
    return order;
  }

  async findByOrderNo(orderNo: string): Promise<Order> {
    const order = await this.orderModel.findOne({ orderNo }).exec();
    if (!order) {
      throw new NotFoundException(`订单不存在: ${orderNo}`);
    }
    return order;
  }

  async updateStatus(id: string, status: string, remark?: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`订单不存在: ${id}`);
    }
    order.status = status;
    if (remark) order.remark = remark;
    return order.save();
  }

  async markRestricted(id: string, hasRestricted: boolean, detail?: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new NotFoundException(`订单不存在: ${id}`);
    }
    order.hasRestrictedItems = hasRestricted;
    if (detail) order.remark = detail;
    return order.save();
  }

  async importFromExcel(file: Express.Multer.File): Promise<ImportResultDto> {
    const result: ImportResultDto = { success: 0, failed: 0, errors: [] };

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet);

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const rowNum = i + 2;

        try {
          if (!row['订单号'] || !row['平台'] || !row['店铺名称']) {
            throw new Error('缺少必填字段：订单号、平台、店铺名称');
          }

          const orderNo = String(row['订单号']).trim();
          const existing = await this.orderModel.findOne({ orderNo });
          if (existing) {
            throw new Error(`订单号已存在: ${orderNo}`);
          }

          const items = [];
          if (row['商品SKU']) {
            items.push({
              sku: String(row['商品SKU'] || '').trim(),
              name: String(row['商品名称'] || '').trim(),
              nameEn: row['商品英文名'] ? String(row['商品英文名']).trim() : undefined,
              quantity: parseFloat(row['数量'] || 0),
              unitPrice: parseFloat(row['单价'] || 0),
              currency: String(row['币种'] || 'USD').trim(),
              weight: row['重量'] ? parseFloat(row['重量']) : undefined,
              brand: row['品牌'] ? String(row['品牌']).trim() : undefined,
              model: row['型号'] ? String(row['型号']).trim() : undefined,
              specification: row['规格'] ? String(row['规格']).trim() : undefined,
              material: row['材质'] ? String(row['材质']).trim() : undefined,
              usage: row['用途'] ? String(row['用途']).trim() : undefined,
            });
          }

          const order = new this.orderModel({
            orderNo,
            platform: String(row['平台']).trim(),
            shopName: String(row['店铺名称']).trim(),
            receiver: {
              name: String(row['收件人'] || '').trim(),
              phone: String(row['联系电话'] || '').trim(),
              country: String(row['国家'] || '').trim(),
              province: row['省份'] ? String(row['省份']).trim() : undefined,
              city: row['城市'] ? String(row['城市']).trim() : undefined,
              address: String(row['详细地址'] || '').trim(),
              zipCode: row['邮编'] ? String(row['邮编']).trim() : undefined,
            },
            items,
            totalAmount: parseFloat(row['订单总金额'] || 0),
            currency: String(row['订单币种'] || 'USD').trim(),
            orderDate: row['下单时间'] ? new Date(row['下单时间']) : new Date(),
            importedBy: 'excel',
            rawData: row,
          });

          await order.save();
          result.success++;
        } catch (err) {
          result.failed++;
          result.errors.push({ row: rowNum, message: err.message });
        }
      }
    } catch (err) {
      throw new BadRequestException('Excel 文件解析失败: ' + err.message);
    }

    return result;
  }
}
