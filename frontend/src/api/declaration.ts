import request from '@/utils/request';
import type { PagedResult } from '@/types';

export interface DeclarationItem {
  id?: string;
  lineNo: number;
  productSku: string;
  productName: string;
  productNameEn?: string;
  hsCode: string;
  hsCodeDescription?: string;
  classificationId?: string;
  quantity: number;
  unit1?: string;
  quantity2?: number;
  unit2?: string;
  unitPrice: number;
  totalPrice: number;
  currency?: string;
  originCountry?: string;
  grossWeight?: number;
  netWeight?: number;
  brand?: string;
  model?: string;
  specification?: string;
  material?: string;
  usage?: string;
  isRestricted: boolean;
  restrictedReason?: string;
  declarationElements?: any[];
  itemStatus?: 'valid' | 'warning' | 'error';
  statusMessage?: string;
}

export interface Declaration {
  id: string;
  declarationNo: string;
  orderId: string;
  orderNo: string;
  version: number;
  parentDeclarationId?: string;
  declarationType: 'normal' | 'redeclare';
  ieFlag: 'I' | 'E';
  declarantCode?: string;
  declarantName?: string;
  tradeMode: string;
  customsCode?: string;
  portCode?: string;
  transportMode?: string;
  destinationCountry?: string;
  totalValue: number;
  currency: string;
  totalGrossWeight?: number;
  totalNetWeight?: number;
  totalPackageCount: number;
  status: string;
  isLocked: boolean;
  lockReason?: string;
  lockTime?: string;
  hasRestrictedItems: boolean;
  restrictedItemsDetail?: string;
  differenceNote?: string;
  submittedBy?: string;
  submittedAt?: string;
  acceptedBy?: string;
  acceptedAt?: string;
  returnedBy?: string;
  returnedAt?: string;
  returnReason?: string;
  remark?: string;
  items: DeclarationItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DeclarationQueryParams {
  declarationNo?: string;
  orderNo?: string;
  orderId?: string;
  status?: string;
  declarationType?: string;
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}

export interface GenerateFromOrderDto {
  orderId: string;
  createdBy?: string;
}

export interface RedeclareDto {
  differenceNote: string;
  reasonType: 'redeclare' | 'correction' | 'supplement' | 'other';
  createdBy?: string;
  items?: DeclarationItem[];
}

export interface VersionDiff {
  id: string;
  declarationId: string;
  declarationNo: string;
  oldVersion: number;
  newVersion: number;
  oldDeclarationId?: string;
  newDeclarationId?: string;
  headDiffs?: any[];
  itemsAdded?: any[];
  itemsDeleted?: any[];
  itemsModified?: any[];
  differenceNote?: string;
  reasonType?: string;
  createdBy?: string;
  createdAt: string;
}

export const declarationApi = {
  list(params: DeclarationQueryParams): Promise<PagedResult<Declaration>> {
    return request.get('/api/declarations', { params });
  },
  detail(id: string): Promise<Declaration> {
    return request.get(`/api/declarations/${id}`);
  },
  byNo(declarationNo: string): Promise<Declaration> {
    return request.get(`/api/declarations/by-no/${declarationNo}`);
  },
  byOrder(orderId: string): Promise<Declaration[]> {
    return request.get(`/api/declarations/by-order/${orderId}`);
  },
  generateFromOrder(data: GenerateFromOrderDto): Promise<Declaration> {
    return request.post('/api/declarations/generate-from-order', data);
  },
  create(data: any): Promise<Declaration> {
    return request.post('/api/declarations', data);
  },
  update(id: string, data: any): Promise<Declaration> {
    return request.put(`/api/declarations/${id}`, data);
  },
  submit(id: string, submittedBy: string): Promise<Declaration> {
    return request.put(`/api/declarations/${id}/submit`, { submittedBy });
  },
  handleReturn(id: string, returnReason: string, returnedBy?: string): Promise<Declaration> {
    return request.put(`/api/declarations/${id}/return`, { returnReason, returnedBy });
  },
  lock(id: string, reason: string): Promise<Declaration> {
    return request.put(`/api/declarations/${id}/lock`, { reason });
  },
  redeclare(id: string, data: RedeclareDto): Promise<Declaration> {
    return request.post(`/api/declarations/${id}/redeclare`, data);
  },
  versionHistory(id: string): Promise<VersionDiff[]> {
    return request.get(`/api/declarations/${id}/version-history`);
  },
  getDiff(diffId: string): Promise<VersionDiff> {
    return request.get(`/api/declarations/version-diff/${diffId}`);
  },
  accept(id: string, acceptedBy?: string): Promise<Declaration> {
    return request.put(`/api/declarations/${id}/accept`, { acceptedBy });
  },
  clear(id: string): Promise<Declaration> {
    return request.put(`/api/declarations/${id}/clear`);
  },
};
