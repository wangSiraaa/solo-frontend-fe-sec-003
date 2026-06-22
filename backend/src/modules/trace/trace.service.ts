import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderService } from '../order/order.service';
import { DeclarationService } from '../declaration/declaration.service';
import { ReceiptService } from '../receipt/receipt.service';
import { ClassificationService } from '../classification/classification.service';

@Injectable()
export class TraceService {
  constructor(
    private orderService: OrderService,
    private declarationService: DeclarationService,
    private receiptService: ReceiptService,
    private classificationService: ClassificationService,
  ) {}

  async traceByOrderId(orderId: string) {
    const order = await this.orderService.findOne(orderId);
    if (!order) {
      throw new NotFoundException(`订单不存在: ${orderId}`);
    }
    return this.buildTraceChain(order);
  }

  async traceByOrderNo(orderNo: string) {
    const order = await this.orderService.findByOrderNo(orderNo);
    if (!order) {
      throw new NotFoundException(`订单不存在: ${orderNo}`);
    }
    return this.buildTraceChain(order);
  }

  async traceByDeclarationId(declarationId: string) {
    const declaration = await this.declarationService.findOne(declarationId);
    if (!declaration) {
      throw new NotFoundException(`申报单不存在: ${declarationId}`);
    }
    const order = await this.orderService.findOne(declaration.orderId);
    return this.buildTraceChain(order);
  }

  async traceByDeclarationNo(declarationNo: string) {
    const declaration = await this.declarationService.findByDeclarationNo(declarationNo);
    if (!declaration) {
      throw new NotFoundException(`申报单不存在: ${declarationNo}`);
    }
    const order = await this.orderService.findOne(declaration.orderId);
    return this.buildTraceChain(order);
  }

  async traceByReceiptId(receiptId: string) {
    const receipt = await this.receiptService.findOne(receiptId);
    if (!receipt) {
      throw new NotFoundException(`回执不存在: ${receiptId}`);
    }
    const declaration = await this.declarationService.findOne(receipt.declarationId);
    const order = await this.orderService.findOne(declaration.orderId);
    return this.buildTraceChain(order);
  }

  async traceByReceiptNo(receiptNo: string) {
    const receipt = await this.receiptService.findByReceiptNo(receiptNo);
    if (!receipt) {
      throw new NotFoundException(`回执不存在: ${receiptNo}`);
    }
    const declaration = await this.declarationService.findOne(receipt.declarationId);
    const order = await this.orderService.findOne(declaration.orderId);
    return this.buildTraceChain(order);
  }

  async traceBySku(sku: string) {
    const classifications = await this.classificationService.findBySkuList([sku]);
    return {
      sku,
      classifications: classifications || [],
    };
  }

  private async buildTraceChain(order: any) {
    const declarations = await this.declarationService.findByOrderId(order._id?.toString() || order.id);

    const skus = (order.items || []).map((item: any) => item.sku);
    const classifications = skus.length > 0 ? await this.classificationService.findBySkuList(skus) : [];

    const classificationMap = new Map();
    classifications.forEach((c: any) => {
      classificationMap.set(c.productSku, c);
    });

    const declarationChains = [];
    for (const decl of declarations) {
      const receipts = await this.receiptService.findByDeclarationId(decl.id);
      const versionHistory = await this.declarationService.getVersionHistory(decl.id);

      declarationChains.push({
        declaration: {
          id: decl.id,
          declarationNo: decl.declarationNo,
          version: decl.version,
          declarationType: decl.declarationType,
          parentDeclarationId: decl.parentDeclarationId,
          status: decl.status,
          isLocked: decl.isLocked,
          lockReason: decl.lockReason,
          hasRestrictedItems: decl.hasRestrictedItems,
          restrictedItemsDetail: decl.restrictedItemsDetail,
          totalValue: decl.totalValue,
          currency: decl.currency,
          differenceNote: decl.differenceNote,
          ieFlag: decl.ieFlag,
          tradeMode: decl.tradeMode,
          customsCode: decl.customsCode,
          portCode: decl.portCode,
          destinationCountry: decl.destinationCountry,
          remark: decl.remark,
          createdAt: decl.createdAt,
          updatedAt: decl.updatedAt,
          submittedAt: decl.submittedAt,
          returnedAt: decl.returnedAt,
          acceptedAt: decl.acceptedAt,
        },
        items: decl.items?.map((item: any) => ({
          lineNo: item.lineNo,
          productSku: item.productSku,
          productName: item.productName,
          hsCode: item.hsCode,
          hsCodeDescription: item.hsCodeDescription,
          classification: classificationMap.get(item.productSku) || null,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          currency: item.currency,
          originCountry: item.originCountry,
          isRestricted: item.isRestricted,
          restrictedReason: item.restrictedReason,
          declarationElements: item.declarationElements,
          brand: item.brand,
          model: item.model,
          specification: item.specification,
          material: item.material,
          usage: item.usage,
          itemStatus: item.itemStatus,
          statusMessage: item.statusMessage,
        })),
        receipts: receipts.map((r: any) => ({
          id: r._id,
          receiptNo: r.receiptNo,
          status: r.status,
          customsOffice: r.customsOffice,
          customsOfficer: r.customsOfficer,
          receiptDate: r.receiptDate,
          returnReasons: r.returnReasons,
          totalReturnedItems: r.totalReturnedItems,
          totalClearedItems: r.totalClearedItems,
          remark: r.remark,
          createdAt: r.createdAt,
        })),
        versionHistory: versionHistory.map((v: any) => ({
          id: v.id,
          oldVersion: v.oldVersion,
          newVersion: v.newVersion,
          reasonType: v.reasonType,
          differenceNote: v.differenceNote,
          headDiffs: v.headDiffs,
          itemsAdded: v.itemsAdded,
          itemsDeleted: v.itemsDeleted,
          itemsModified: v.itemsModified,
          createdAt: v.createdAt,
          createdBy: v.createdBy,
        })),
      });
    }

    const latestStatus = this.computeOverallStatus(declarationChains);

    return {
      traceId: `TRACE-${order.orderNo}-${Date.now()}`,
      order: {
        id: order._id?.toString() || order.id,
        orderNo: order.orderNo,
        platform: order.platform,
        shopName: order.shopName,
        status: order.status,
        hasRestrictedItems: order.hasRestrictedItems,
        totalAmount: order.totalAmount,
        currency: order.currency,
        orderDate: order.orderDate,
        remark: order.remark,
        createdAt: order.createdAt,
        receiver: order.receiver,
        items: (order.items || []).map((item: any) => ({
          ...item,
          classification: classificationMap.get(item.sku) || null,
        })),
      },
      classifications: Array.from(classificationMap.values()),
      declarationChain: declarationChains,
      overallStatus: latestStatus,
      timeline: this.buildTimeline(order, declarationChains),
    };
  }

  private computeOverallStatus(declarationChains: any[]): { status: string; message: string } {
    if (declarationChains.length === 0) {
      return { status: 'pending', message: '待生成申报单' };
    }

    const latest = declarationChains[declarationChains.length - 1];
    const status = latest.declaration.status;

    const statusMap: Record<string, string> = {
      draft: '草稿',
      reviewing: '审核中',
      submitted: '已提交海关',
      accepted: '海关已接受',
      returned: '海关退单',
      cleared: '已通关',
      locked: '已锁定',
      obsolete: '已作废',
    };

    return {
      status,
      message: statusMap[status] || status,
    };
  }

  private buildTimeline(order: any, declarationChains: any[]) {
    const events: any[] = [];

    events.push({
      time: order.createdAt || new Date(),
      type: 'order_created',
      typeName: '订单导入',
      description: `订单 ${order.orderNo} 已导入系统`,
      operator: order.importedBy || 'system',
    });

    for (const chain of declarationChains) {
      const { declaration, receipts, versionHistory } = chain;

      events.push({
        time: declaration.createdAt,
        type: 'declaration_created',
        typeName: '申报单创建',
        description: `申报单 ${declaration.declarationNo} (v${declaration.version}) 已创建${declaration.parentDeclarationId ? '（重新申报）' : ''}`,
        operator: declaration.createdBy,
        data: { declarationNo: declaration.declarationNo, version: declaration.version },
      });

      for (const vh of versionHistory) {
        events.push({
          time: vh.createdAt,
          type: 'version_diff',
          typeName: '版本差异',
          description: `v${vh.oldVersion} → v${vh.newVersion} 差异: ${vh.differenceNote || '未填写说明'}`,
          operator: vh.createdBy,
          data: { diffId: vh.id, oldVersion: vh.oldVersion, newVersion: vh.newVersion },
        });
      }

      if (declaration.submittedAt) {
        events.push({
          time: declaration.submittedAt,
          type: 'declaration_submitted',
          typeName: '申报单提交',
          description: `申报单 ${declaration.declarationNo} 已提交海关`,
          operator: declaration.submittedBy,
        });
      }

      for (const receipt of receipts) {
        events.push({
          time: receipt.receiptDate || receipt.createdAt,
          type: `customs_${receipt.status}`,
          typeName:
            receipt.status === 'accepted'
              ? '海关接受'
              : receipt.status === 'returned'
              ? '海关退单'
              : receipt.status === 'cleared'
              ? '海关通关'
              : '海关查验',
          description: `回执 ${receipt.receiptNo}: ${
            receipt.status === 'returned'
              ? receipt.returnReasons?.map((r: any) => r.message).join('; ') || '退单'
              : receipt.status
          }`,
          operator: receipt.customsOfficer || 'customs',
          data: { receiptNo: receipt.receiptNo, returnReasons: receipt.returnReasons },
        });
      }

      if (declaration.returnedAt) {
        events.push({
          time: declaration.returnedAt,
          type: 'declaration_returned',
          typeName: '申报单退单锁定',
          description: `申报单 ${declaration.declarationNo} 已锁定: ${declaration.lockReason || declaration.returnReason}`,
          operator: declaration.returnedBy,
        });
      }

      if (declaration.acceptedAt) {
        events.push({
          time: declaration.acceptedAt,
          type: 'declaration_accepted',
          typeName: '海关接受申报',
          description: `申报单 ${declaration.declarationNo} 已被海关接受`,
          operator: declaration.acceptedBy,
        });
      }
    }

    return events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
  }
}
