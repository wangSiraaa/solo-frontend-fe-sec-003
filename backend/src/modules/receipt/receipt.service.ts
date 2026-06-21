import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CustomsReceipt, CustomsReceiptDocument } from './schemas/customs-receipt.schema';
import { CreateReceiptDto, QueryReceiptDto } from './dto/receipt.dto';
import { DeclarationService } from '../declaration/declaration.service';

@Injectable()
export class ReceiptService {
  constructor(
    @InjectModel(CustomsReceipt.name) private receiptModel: Model<CustomsReceiptDocument>,
    private declarationService: DeclarationService,
  ) {}

  async create(dto: CreateReceiptDto): Promise<CustomsReceipt> {
    const existing = await this.receiptModel.findOne({ receiptNo: dto.receiptNo });
    if (existing) {
      throw new BadRequestException(`回执号 ${dto.receiptNo} 已存在`);
    }

    const declaration = await this.declarationService.findOne(dto.declarationId);
    if (!declaration) {
      throw new BadRequestException(`申报单不存在: ${dto.declarationId}`);
    }

    const receipt = new this.receiptModel({
      ...dto,
      receiptDate: dto.receiptDate || new Date(),
    });

    if (dto.status === 'returned') {
      const returnReason = dto.returnReasons
        ? dto.returnReasons.map((r) => `[${r.code}] ${r.message}${r.suggestion ? ' 建议：' + r.suggestion : ''}`).join('\n')
        : '海关退单';
      await this.declarationService.handleReturn(dto.declarationId, returnReason, dto.customsOfficer);
    } else if (dto.status === 'accepted') {
      await this.declarationService.accept(dto.declarationId, dto.customsOfficer);
    } else if (dto.status === 'cleared') {
      await this.declarationService.clear(dto.declarationId);
    }

    return receipt.save();
  }

  async findAll(query: QueryReceiptDto): Promise<{
    data: CustomsReceipt[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const { declarationId, declarationNo, receiptNo, status, page = 1, pageSize = 20 } = query;
    const filter: any = {};

    if (declarationId) filter.declarationId = declarationId;
    if (declarationNo) filter.declarationNo = { $regex: declarationNo, $options: 'i' };
    if (receiptNo) filter.receiptNo = { $regex: receiptNo, $options: 'i' };
    if (status) filter.status = status;

    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      this.receiptModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).exec(),
      this.receiptModel.countDocuments(filter).exec(),
    ]);

    return { data, total, page, pageSize };
  }

  async findOne(id: string): Promise<CustomsReceipt> {
    const receipt = await this.receiptModel.findById(id).exec();
    if (!receipt) {
      throw new NotFoundException(`海关回执不存在: ${id}`);
    }
    return receipt;
  }

  async findByReceiptNo(receiptNo: string): Promise<CustomsReceipt> {
    const receipt = await this.receiptModel.findOne({ receiptNo }).exec();
    if (!receipt) {
      throw new NotFoundException(`海关回执不存在: ${receiptNo}`);
    }
    return receipt;
  }

  async findByDeclarationId(declarationId: string): Promise<CustomsReceipt[]> {
    return this.receiptModel
      .find({ declarationId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async getReturnReasonsByDeclaration(declarationId: string): Promise<any> {
    const receipts = await this.receiptModel
      .find({ declarationId, status: 'returned' })
      .sort({ createdAt: -1 })
      .exec();

    return {
      total: receipts.length,
      latest: receipts[0] || null,
      history: receipts.map((r) => ({
        receiptNo: r.receiptNo,
        receiptDate: r.receiptDate,
        returnReasons: r.returnReasons,
        totalReturnedItems: r.totalReturnedItems,
      })),
    };
  }
}
