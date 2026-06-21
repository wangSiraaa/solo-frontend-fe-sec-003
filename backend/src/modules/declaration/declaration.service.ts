import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, ILike } from 'typeorm';
import { Declaration } from './entities/declaration.entity';
import { DeclarationItem } from './entities/declaration-item.entity';
import { DeclarationVersionDiff, FieldDiff } from './entities/declaration-version-diff.entity';
import {
  CreateDeclarationDto,
  UpdateDeclarationDto,
  RedeclareDto,
  SubmitDeclarationDto,
  QueryDeclarationDto,
  GenerateFromOrderDto,
} from './dto/declaration.dto';
import { OrderService } from '../order/order.service';
import { ClassificationService } from '../classification/classification.service';

@Injectable()
export class DeclarationService {
  constructor(
    @InjectRepository(Declaration)
    private declarationRepository: Repository<Declaration>,
    @InjectRepository(DeclarationItem)
    private declarationItemRepository: Repository<DeclarationItem>,
    @InjectRepository(DeclarationVersionDiff)
    private versionDiffRepository: Repository<DeclarationVersionDiff>,
    private orderService: OrderService,
    private classificationService: ClassificationService,
  ) {}

  private generateDeclarationNo(): string {
    const now = new Date();
    const dateStr = now.getFullYear().toString() +
      (now.getMonth() + 1).toString().padStart(2, '0') +
      now.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `CD${dateStr}${random}`;
  }

  async generateFromOrder(dto: GenerateFromOrderDto): Promise<Declaration> {
    const order = await this.orderService.findOne(dto.orderId);
    if (!order) {
      throw new NotFoundException(`订单不存在: ${dto.orderId}`);
    }

    const existingDeclarations = await this.declarationRepository.find({
      where: { orderId: dto.orderId },
    });
    if (existingDeclarations.length > 0) {
      const activeOne = existingDeclarations.find(
        (d) => !['obsolete', 'locked'].includes(d.status),
      );
      if (activeOne) {
        throw new BadRequestException(
          `订单 ${order.orderNo} 已有进行中的申报单: ${activeOne.declarationNo}`,
        );
      }
    }

    const skus = order.items.map((item) => item.sku);
    const classificationMap = new Map();
    if (skus.length > 0) {
      const classifications = await this.classificationService.findBySkuList(skus);
      classifications.forEach((c) => classificationMap.set(c.productSku, c));
    }

    const restrictedItems: string[] = [];
    const declarationItems: DeclarationItem[] = [];
    let hasRestricted = false;

    order.items.forEach((item, index) => {
      const classification = classificationMap.get(item.sku);
      const isRestricted = classification?.isRestricted || false;

      if (isRestricted) {
        hasRestricted = true;
        restrictedItems.push(
          `SKU:${item.sku} 名称:${item.name} 原因:${classification?.restrictedReason || '禁限类商品'}`,
        );
      }

      const declItem = this.declarationItemRepository.create({
        lineNo: index + 1,
        productSku: item.sku,
        productName: item.name,
        productNameEn: item.nameEn,
        hsCode: classification?.hsCode || '',
        hsCodeDescription: classification?.hsCodeDescription || '',
        classificationId: classification?.id,
        quantity: item.quantity,
        unit1: classification?.unit1,
        unitPrice: item.unitPrice,
        totalPrice: item.quantity * item.unitPrice,
        currency: item.currency || order.currency,
        originCountry: classification?.originCountry,
        grossWeight: item.weight,
        netWeight: item.weight,
        brand: item.brand,
        model: item.model,
        specification: item.specification,
        material: item.material,
        usage: item.usage,
        isRestricted,
        restrictedReason: classification?.restrictedReason,
        declarationElements: classification?.declarationElements || [],
        itemStatus: isRestricted ? 'error' : classification ? 'valid' : 'warning',
        statusMessage: isRestricted
          ? classification?.restrictedReason || '禁限类商品'
          : !classification
          ? '未配置商品归类'
          : '',
      });
      declarationItems.push(declItem);
    });

    const totalValue = declarationItems.reduce((sum, it) => sum + Number(it.totalPrice), 0);

    const declaration = this.declarationRepository.create({
      declarationNo: this.generateDeclarationNo(),
      orderId: dto.orderId,
      orderNo: order.orderNo,
      version: 1,
      declarationType: 'normal',
      ieFlag: 'E',
      tradeMode: '9610',
      destinationCountry: order.receiver.country,
      totalValue,
      currency: order.currency,
      totalPackageCount: 1,
      status: 'draft',
      isLocked: false,
      hasRestrictedItems: hasRestricted,
      restrictedItemsDetail: restrictedItems.join('\n'),
      createdBy: dto.createdBy || 'system',
      items: declarationItems,
    });

    return this.declarationRepository.save(declaration);
  }

  async create(dto: CreateDeclarationDto): Promise<Declaration> {
    const restrictedItems = dto.items.filter((i) => i.isRestricted);
    if (restrictedItems.length > 0) {
      throw new BadRequestException(
        `存在禁限类商品，无法生成申报单: ${restrictedItems.map((i) => `${i.productSku}:${i.restrictedReason}`).join('; ')}`,
      );
    }

    const declaration = this.declarationRepository.create({
      declarationNo: this.generateDeclarationNo(),
      orderId: dto.orderId,
      orderNo: dto.orderNo,
      version: 1,
      declarationType: 'normal',
      ieFlag: dto.ieFlag || 'E',
      declarantCode: dto.declarantCode,
      declarantName: dto.declarantName,
      tradeMode: dto.tradeMode || '9610',
      customsCode: dto.customsCode,
      portCode: dto.portCode,
      transportMode: dto.transportMode,
      destinationCountry: dto.destinationCountry,
      totalValue: dto.items.reduce((sum, it) => sum + it.totalPrice, 0),
      currency: dto.currency || 'USD',
      status: 'draft',
      isLocked: false,
      hasRestrictedItems: dto.items.some((i) => i.isRestricted),
      remark: dto.remark,
      createdBy: dto.createdBy || 'system',
      items: dto.items.map((it, idx) =>
        this.declarationItemRepository.create({
          ...it,
          lineNo: idx + 1,
          totalPrice: it.totalPrice || it.quantity * it.unitPrice,
        }),
      ),
    });

    return this.declarationRepository.save(declaration);
  }

  async findAll(query: QueryDeclarationDto): Promise<{
    data: Declaration[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const {
      declarationNo,
      orderNo,
      orderId,
      status,
      declarationType,
      page = 1,
      pageSize = 20,
      startDate,
      endDate,
    } = query;

    const where: any = {};
    if (declarationNo) where.declarationNo = ILike(`%${declarationNo}%`);
    if (orderNo) where.orderNo = ILike(`%${orderNo}%`);
    if (orderId) where.orderId = orderId;
    if (status) where.status = status;
    if (declarationType) where.declarationType = declarationType;
    if (startDate && endDate) {
      where.createdAt = Between(new Date(startDate), new Date(endDate));
    }

    const skip = (page - 1) * pageSize;
    const [data, total] = await this.declarationRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: pageSize,
    });

    return { data, total, page, pageSize };
  }

  async findOne(id: string): Promise<Declaration> {
    const declaration = await this.declarationRepository.findOne({ where: { id } });
    if (!declaration) {
      throw new NotFoundException(`申报单不存在: ${id}`);
    }
    return declaration;
  }

  async findByDeclarationNo(declarationNo: string): Promise<Declaration> {
    const declaration = await this.declarationRepository.findOne({ where: { declarationNo } });
    if (!declaration) {
      throw new NotFoundException(`申报单不存在: ${declarationNo}`);
    }
    return declaration;
  }

  async findByOrderId(orderId: string): Promise<Declaration[]> {
    return this.declarationRepository.find({
      where: { orderId },
      order: { version: 'DESC', createdAt: 'DESC' },
    });
  }

  async update(id: string, dto: UpdateDeclarationDto): Promise<Declaration> {
    const declaration = await this.findOne(id);

    if (declaration.isLocked) {
      throw new ForbiddenException(`申报单已锁定，无法修改`);
    }
    if (['submitted', 'accepted', 'cleared', 'locked'].includes(declaration.status)) {
      throw new BadRequestException(`当前状态 ${declaration.status} 不允许修改`);
    }

    if (dto.items) {
      const restrictedItems = dto.items.filter((i) => i.isRestricted);
      if (restrictedItems.length > 0) {
        throw new BadRequestException(
          `存在禁限类商品: ${restrictedItems.map((i) => `${i.productSku}`).join(', ')}`,
        );
      }

      declaration.items = dto.items.map((it, idx) =>
        this.declarationItemRepository.create({
          ...it,
          lineNo: idx + 1,
          totalPrice: it.totalPrice || it.quantity * it.unitPrice,
        }),
      );
      declaration.totalValue = dto.items.reduce((sum, it) => sum + it.totalPrice, 0);
      declaration.hasRestrictedItems = dto.items.some((i) => i.isRestricted);
    }

    if (dto.declarantCode) declaration.declarantCode = dto.declarantCode;
    if (dto.declarantName) declaration.declarantName = dto.declarantName;
    if (dto.customsCode) declaration.customsCode = dto.customsCode;
    if (dto.portCode) declaration.portCode = dto.portCode;
    if (dto.transportMode) declaration.transportMode = dto.transportMode;
    if (dto.remark !== undefined) declaration.remark = dto.remark;

    return this.declarationRepository.save(declaration);
  }

  async submit(id: string, dto: SubmitDeclarationDto): Promise<Declaration> {
    const declaration = await this.findOne(id);

    if (declaration.isLocked) {
      throw new ForbiddenException(`申报单已锁定，无法提交`);
    }
    if (declaration.status !== 'draft' && declaration.status !== 'returned') {
      throw new BadRequestException(`只有草稿或退单状态才能提交，当前状态: ${declaration.status}`);
    }
    if (declaration.hasRestrictedItems) {
      throw new BadRequestException('存在禁限类商品，无法提交申报');
    }
    if (!declaration.items || declaration.items.length === 0) {
      throw new BadRequestException('申报单明细不能为空');
    }

    for (const item of declaration.items) {
      if (!item.hsCode) {
        throw new BadRequestException(`商品 ${item.productSku} 缺少HS编码`);
      }
      if (!item.declarationElements || item.declarationElements.length === 0) {
        throw new BadRequestException(`商品 ${item.productSku} 缺少申报要素`);
      }
    }

    declaration.status = 'submitted';
    declaration.submittedBy = dto.submittedBy;
    declaration.submittedAt = new Date();
    return this.declarationRepository.save(declaration);
  }

  async handleReturn(id: string, returnReason: string, returnedBy?: string): Promise<Declaration> {
    const declaration = await this.findOne(id);

    declaration.status = 'returned';
    declaration.returnedBy = returnedBy || 'system';
    declaration.returnedAt = new Date();
    declaration.returnReason = returnReason;
    declaration.isLocked = true;
    declaration.lockReason = '海关退单';
    declaration.lockTime = new Date();

    return this.declarationRepository.save(declaration);
  }

  async lock(id: string, reason: string): Promise<Declaration> {
    const declaration = await this.findOne(id);
    declaration.isLocked = true;
    declaration.lockReason = reason;
    declaration.lockTime = new Date();
    declaration.status = 'locked';
    return this.declarationRepository.save(declaration);
  }

  async redeclare(id: string, dto: RedeclareDto): Promise<Declaration> {
    const oldDeclaration = await this.findOne(id);

    if (oldDeclaration.status !== 'returned') {
      throw new BadRequestException(`只有退单状态的申报单才能重新申报，当前状态: ${oldDeclaration.status}`);
    }

    const newVersion = oldDeclaration.version + 1;
    const newDeclarationNo = this.generateDeclarationNo();

    let newItems: DeclarationItem[];
    if (dto.items && dto.items.length > 0) {
      newItems = dto.items.map((it, idx) =>
        this.declarationItemRepository.create({
          ...it,
          lineNo: idx + 1,
          totalPrice: it.totalPrice || it.quantity * it.unitPrice,
        }),
      );
    } else {
      newItems = oldDeclaration.items.map((item) =>
        this.declarationItemRepository.create({
          lineNo: item.lineNo,
          productSku: item.productSku,
          productName: item.productName,
          productNameEn: item.productNameEn,
          hsCode: item.hsCode,
          hsCodeDescription: item.hsCodeDescription,
          classificationId: item.classificationId,
          quantity: item.quantity,
          unit1: item.unit1,
          quantity2: item.quantity2,
          unit2: item.unit2,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          currency: item.currency,
          originCountry: item.originCountry,
          grossWeight: item.grossWeight,
          netWeight: item.netWeight,
          brand: item.brand,
          model: item.model,
          specification: item.specification,
          material: item.material,
          usage: item.usage,
          isRestricted: item.isRestricted,
          restrictedReason: item.restrictedReason,
          declarationElements: item.declarationElements,
          itemStatus: 'valid',
        }),
      );
    }

    const restrictedItems = newItems.filter((i) => i.isRestricted);
    if (restrictedItems.length > 0) {
      throw new BadRequestException('存在禁限类商品，无法重新申报');
    }

    const headDiffs = this.compareHead(oldDeclaration, {
      ...oldDeclaration,
      items: newItems,
    });
    const itemsDiff = this.compareItems(oldDeclaration.items, newItems);

    const versionDiff = this.versionDiffRepository.create({
      declarationId: oldDeclaration.id,
      declarationNo: oldDeclaration.declarationNo,
      oldVersion: oldDeclaration.version,
      newVersion,
      oldDeclarationId: oldDeclaration.id,
      headDiffs,
      itemsAdded: itemsDiff.added,
      itemsDeleted: itemsDiff.deleted,
      itemsModified: itemsDiff.modified,
      differenceNote: dto.differenceNote,
      reasonType: dto.reasonType,
      createdBy: dto.createdBy || 'system',
    });
    await this.versionDiffRepository.save(versionDiff);

    const newDeclaration = this.declarationRepository.create({
      declarationNo: newDeclarationNo,
      orderId: oldDeclaration.orderId,
      orderNo: oldDeclaration.orderNo,
      version: newVersion,
      parentDeclarationId: oldDeclaration.id,
      declarationType: 'redeclare',
      ieFlag: oldDeclaration.ieFlag,
      declarantCode: oldDeclaration.declarantCode,
      declarantName: oldDeclaration.declarantName,
      tradeMode: oldDeclaration.tradeMode,
      customsCode: oldDeclaration.customsCode,
      portCode: oldDeclaration.portCode,
      transportMode: oldDeclaration.transportMode,
      destinationCountry: oldDeclaration.destinationCountry,
      totalValue: newItems.reduce((sum, it) => sum + Number(it.totalPrice), 0),
      currency: oldDeclaration.currency,
      totalGrossWeight: oldDeclaration.totalGrossWeight,
      totalNetWeight: oldDeclaration.totalNetWeight,
      totalPackageCount: oldDeclaration.totalPackageCount,
      status: 'draft',
      isLocked: false,
      hasRestrictedItems: false,
      differenceNote: dto.differenceNote,
      remark: `基于 ${oldDeclaration.declarationNo} 重新申报`,
      createdBy: dto.createdBy || 'system',
      items: newItems,
    });

    return this.declarationRepository.save(newDeclaration);
  }

  async getVersionHistory(declarationId: string): Promise<DeclarationVersionDiff[]> {
    return this.versionDiffRepository.find({
      where: { declarationId },
      order: { createdAt: 'DESC' },
    });
  }

  async getDiff(diffId: string): Promise<DeclarationVersionDiff> {
    const diff = await this.versionDiffRepository.findOne({ where: { id: diffId } });
    if (!diff) {
      throw new NotFoundException(`版本差异不存在: ${diffId}`);
    }
    return diff;
  }

  async accept(id: string, acceptedBy?: string): Promise<Declaration> {
    const declaration = await this.findOne(id);
    declaration.status = 'accepted';
    declaration.acceptedBy = acceptedBy || 'system';
    declaration.acceptedAt = new Date();
    return this.declarationRepository.save(declaration);
  }

  async clear(id: string): Promise<Declaration> {
    const declaration = await this.findOne(id);
    declaration.status = 'cleared';
    return this.declarationRepository.save(declaration);
  }

  private compareHead(oldD: Declaration, newD: any): FieldDiff[] {
    const diffs: FieldDiff[] = [];
    const fields = [
      { key: 'ieFlag', name: '进出口标志' },
      { key: 'customsCode', name: '海关代码' },
      { key: 'portCode', name: '口岸代码' },
      { key: 'transportMode', name: '运输方式' },
      { key: 'tradeMode', name: '贸易方式' },
      { key: 'declarantCode', name: '申报单位代码' },
      { key: 'declarantName', name: '申报单位名称' },
      { key: 'destinationCountry', name: '目的国' },
      { key: 'currency', name: '币制' },
      { key: 'remark', name: '备注' },
    ];

    for (const f of fields) {
      const oldVal = oldD[f.key];
      const newVal = newD[f.key];
      if (oldVal !== newVal) {
        diffs.push({
          field: f.key,
          fieldName: f.name,
          oldValue: oldVal,
          newValue: newVal,
          changeType: oldVal === undefined || oldVal === null ? 'added' : newVal === undefined || newVal === null ? 'deleted' : 'modified',
        });
      }
    }

    return diffs;
  }

  private compareItems(
    oldItems: DeclarationItem[],
    newItems: DeclarationItem[],
  ): { added: any[]; deleted: any[]; modified: any[] } {
    const oldMap = new Map(oldItems.map((it) => [it.lineNo, it]));
    const newMap = new Map(newItems.map((it) => [it.lineNo, it]));
    const added: any[] = [];
    const deleted: any[] = [];
    const modified: any[] = [];

    const itemFields = [
      { key: 'productSku', name: '商品SKU' },
      { key: 'productName', name: '商品名称' },
      { key: 'productNameEn', name: '商品英文名' },
      { key: 'hsCode', name: 'HS编码' },
      { key: 'hsCodeDescription', name: 'HS编码描述' },
      { key: 'quantity', name: '数量' },
      { key: 'unit1', name: '第一计量单位' },
      { key: 'quantity2', name: '第二数量' },
      { key: 'unit2', name: '第二计量单位' },
      { key: 'unitPrice', name: '单价' },
      { key: 'totalPrice', name: '总价' },
      { key: 'currency', name: '币制' },
      { key: 'originCountry', name: '原产国' },
      { key: 'grossWeight', name: '毛重' },
      { key: 'netWeight', name: '净重' },
      { key: 'brand', name: '品牌' },
      { key: 'model', name: '型号' },
      { key: 'specification', name: '规格' },
      { key: 'material', name: '材质' },
      { key: 'usage', name: '用途' },
      { key: 'isRestricted', name: '是否禁限' },
      { key: 'restrictedReason', name: '禁限原因' },
    ];

    for (const [lineNo, newItem] of newMap.entries()) {
      if (!oldMap.has(lineNo)) {
        added.push({ lineNo, sku: newItem.productSku, ...newItem });
      } else {
        const oldItem = oldMap.get(lineNo);
        const diffs: FieldDiff[] = [];
        for (const f of itemFields) {
          const oldVal = oldItem[f.key];
          const newVal = newItem[f.key];
          const oldStr = String(oldVal ?? '');
          const newStr = String(newVal ?? '');
          if (oldStr !== newStr) {
            diffs.push({
              field: f.key,
              fieldName: f.name,
              oldValue: oldVal,
              newValue: newVal,
              changeType:
                oldVal === undefined || oldVal === null
                  ? 'added'
                  : newVal === undefined || newVal === null
                  ? 'deleted'
                  : 'modified',
            });
          }
        }
        if (diffs.length > 0) {
          modified.push({ lineNo, sku: newItem.productSku, diffs });
        }
      }
    }

    for (const [lineNo, oldItem] of oldMap.entries()) {
      if (!newMap.has(lineNo)) {
        deleted.push({ lineNo, sku: oldItem.productSku, ...oldItem });
      }
    }

    return { added, deleted, modified };
  }
}
