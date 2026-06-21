import request from '@/utils/request';
import type { PagedResult } from '@/types';

export interface ReturnReason {
  code: string;
  message: string;
  field?: string;
  suggestion?: string;
}

export interface CustomsReceipt {
  _id?: string;
  id?: string;
  declarationId: string;
  declarationNo: string;
  declarationVersion: number;
  receiptNo: string;
  status: 'accepted' | 'returned' | 'cleared' | 'inspection';
  customsOffice?: string;
  customsOfficer?: string;
  receiptDate: string;
  returnReasons?: ReturnReason[];
  totalReturnedItems?: number;
  totalClearedItems?: number;
  rawReceipt?: any;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReceiptQueryParams {
  declarationId?: string;
  declarationNo?: string;
  receiptNo?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export const receiptApi = {
  list(params: ReceiptQueryParams): Promise<PagedResult<CustomsReceipt>> {
    return request.get('/api/receipts', { params });
  },
  detail(id: string): Promise<CustomsReceipt> {
    return request.get(`/api/receipts/${id}`);
  },
  create(data: Partial<CustomsReceipt>): Promise<CustomsReceipt> {
    return request.post('/api/receipts', data);
  },
  byDeclaration(declarationId: string): Promise<CustomsReceipt[]> {
    return request.get(`/api/receipts/by-declaration/${declarationId}`);
  },
  getReturnReasons(declarationId: string) {
    return request.get(`/api/receipts/declaration/${declarationId}/return-reasons`);
  },
};
