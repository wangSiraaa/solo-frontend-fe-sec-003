import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import { ProductClassification } from './entities/product-classification.entity';
import {
  CreateClassificationDto,
  UpdateClassificationDto,
  QueryClassificationDto,
  CheckRestrictedDto,
  RestrictedCheckResult,
} from './dto/classification.dto';

@Injectable()
export class ClassificationService {
  constructor(
    @InjectRepository(ProductClassification)
    private classificationRepository: Repository<ProductClassification>,
  ) {}

  async create(dto: CreateClassificationDto): Promise<ProductClassification> {
    const existing = await this.classificationRepository.findOne({
      where: { productSku: dto.productSku, status: 'confirmed' },
    });
    if (existing) {
      throw new BadRequestException(`SKU ${dto.productSku} 已存在已确认的归类信息`);
    }

    const classification = this.classificationRepository.create({
      ...dto,
      version: 1,
      status: 'draft',
    });
    return this.classificationRepository.save(classification);
  }

  async findAll(query: QueryClassificationDto): Promise<{
    data: ProductClassification[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const { productSku, productName, hsCode, isRestricted, status, page = 1, pageSize = 20 } = query;
    const where: any = {};

    if (productSku) where.productSku = ILike(`%${productSku}%`);
    if (productName) where.productName = ILike(`%${productName}%`);
    if (hsCode) where.hsCode = ILike(`%${hsCode}%`);
    if (isRestricted !== undefined) where.isRestricted = isRestricted;
    if (status) where.status = status;

    const skip = (page - 1) * pageSize;
    const [data, total] = await this.classificationRepository.findAndCount({
      where,
      order: { updatedAt: 'DESC' },
      skip,
      take: pageSize,
    });

    return { data, total, page, pageSize };
  }

  async findOne(id: string): Promise<ProductClassification> {
    const classification = await this.classificationRepository.findOne({ where: { id } });
    if (!classification) {
      throw new NotFoundException(`商品归类不存在: ${id}`);
    }
    return classification;
  }

  async findBySku(sku: string): Promise<ProductClassification> {
    const classification = await this.classificationRepository.findOne({
      where: { productSku: sku, status: 'confirmed' },
      order: { version: 'DESC' },
    });
    return classification;
  }

  async findBySkuList(skus: string[]): Promise<ProductClassification[]> {
    return this.classificationRepository
      .createQueryBuilder('c')
      .where('c.product_sku IN (:...skus)', { skus })
      .andWhere('c.status = :status', { status: 'confirmed' })
      .orderBy('c.version', 'DESC')
      .getMany();
  }

  async update(id: string, dto: UpdateClassificationDto): Promise<ProductClassification> {
    const classification = await this.findOne(id);

    if (classification.status === 'confirmed') {
      classification.version += 1;
      classification.status = 'draft';
    }

    Object.assign(classification, dto);
    return this.classificationRepository.save(classification);
  }

  async confirm(id: string, confirmedBy: string): Promise<ProductClassification> {
    const classification = await this.findOne(id);

    if (!classification.hsCode) {
      throw new BadRequestException('HS编码不能为空');
    }
    if (!classification.declarationElements || classification.declarationElements.length === 0) {
      throw new BadRequestException('申报要素不能为空');
    }

    classification.status = 'confirmed';
    classification.confirmedBy = confirmedBy;
    classification.confirmedAt = new Date();
    return this.classificationRepository.save(classification);
  }

  async obsolete(id: string): Promise<ProductClassification> {
    const classification = await this.findOne(id);
    classification.status = 'obsolete';
    return this.classificationRepository.save(classification);
  }

  async remove(id: string): Promise<void> {
    const result = await this.classificationRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`商品归类不存在: ${id}`);
    }
  }

  async checkRestricted(dto: CheckRestrictedDto): Promise<RestrictedCheckResult[]> {
    const results: RestrictedCheckResult[] = [];
    const classifications = await this.findBySkuList(dto.skus);
    const classificationMap = new Map(classifications.map((c) => [c.productSku, c]));

    for (const sku of dto.skus) {
      const c = classificationMap.get(sku);
      results.push({
        sku,
        productName: c?.productName || '',
        isRestricted: c?.isRestricted || false,
        restrictedReason: c?.restrictedReason,
        restrictedType: c?.restrictedType,
        requiresLicense: c?.requiresLicense,
        licenseType: c?.licenseType,
      });
    }

    return results;
  }

  async validateHsCode(hsCode: string): Promise<{ valid: boolean; message?: string }> {
    const cleanCode = hsCode.replace(/\./g, '');
    if (cleanCode.length < 6 || cleanCode.length > 10) {
      return { valid: false, message: 'HS编码长度应为6-10位数字' };
    }
    if (!/^\d+$/.test(cleanCode)) {
      return { valid: false, message: 'HS编码只能包含数字' };
    }
    return { valid: true };
  }
}
