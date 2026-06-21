import request from '@/utils/request';
import type { PagedResult } from '@/types';

export interface DeclarationElement {
  key: string;
  name: string;
  value: string;
  required?: boolean;
}

export interface ProductClassification {
  id: string;
  productSku: string;
  productName: string;
  productNameEn?: string;
  hsCode: string;
  hsCodeDescription?: string;
  unit1?: string;
  unit2?: string;
  taxRate?: number;
  isRestricted: boolean;
  restrictedReason?: string;
  restrictedType?: string;
  requiresLicense: boolean;
  licenseType?: string;
  declarationElements: DeclarationElement[];
  brand?: string;
  model?: string;
  specification?: string;
  material?: string;
  usage?: string;
  originCountry?: string;
  status: 'draft' | 'confirmed' | 'obsolete';
  confirmedBy?: string;
  confirmedAt?: string;
  version: number;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassificationQueryParams {
  productSku?: string;
  productName?: string;
  hsCode?: string;
  isRestricted?: boolean;
  status?: string;
  page?: number;
  pageSize?: number;
}

export interface RestrictedCheckResult {
  sku: string;
  productName: string;
  isRestricted: boolean;
  restrictedReason?: string;
  restrictedType?: string;
  requiresLicense?: boolean;
  licenseType?: string;
}

export const classificationApi = {
  list(params: ClassificationQueryParams): Promise<PagedResult<ProductClassification>> {
    return request.get('/api/classifications', { params });
  },
  detail(id: string): Promise<ProductClassification> {
    return request.get(`/api/classifications/${id}`);
  },
  bySku(sku: string): Promise<ProductClassification> {
    return request.get(`/api/classifications/sku/${sku}`);
  },
  create(data: Partial<ProductClassification>): Promise<ProductClassification> {
    return request.post('/api/classifications', data);
  },
  update(id: string, data: Partial<ProductClassification>): Promise<ProductClassification> {
    return request.put(`/api/classifications/${id}`, data);
  },
  confirm(id: string, confirmedBy: string): Promise<ProductClassification> {
    return request.put(`/api/classifications/${id}/confirm`, { confirmedBy });
  },
  obsolete(id: string): Promise<ProductClassification> {
    return request.put(`/api/classifications/${id}/obsolete`);
  },
  remove(id: string) {
    return request.delete(`/api/classifications/${id}`);
  },
  checkRestricted(skus: string[]): Promise<RestrictedCheckResult[]> {
    return request.post('/api/classifications/check-restricted', { skus });
  },
  validateHsCode(hsCode: string): Promise<{ valid: boolean; message?: string }> {
    return request.get(`/api/classifications/validate/hs-code/${hsCode}`);
  },
};
