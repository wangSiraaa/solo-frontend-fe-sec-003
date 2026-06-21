import request from '@/utils/request';
import type { PagedResult } from '@/types';

export interface OrderItem {
  sku: string;
  name: string;
  nameEn?: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  weight?: number;
  brand?: string;
  model?: string;
  specification?: string;
  material?: string;
  usage?: string;
}

export interface OrderReceiver {
  name: string;
  phone: string;
  country: string;
  province?: string;
  city?: string;
  address: string;
  zipCode?: string;
}

export interface Order {
  _id?: string;
  id?: string;
  orderNo: string;
  platform: string;
  shopName: string;
  receiver: OrderReceiver;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  orderDate?: string;
  status: string;
  hasRestrictedItems: boolean;
  remark?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderQueryParams {
  orderNo?: string;
  platform?: string;
  status?: string;
  shopName?: string;
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
}

export const orderApi = {
  list(params: OrderQueryParams): Promise<PagedResult<Order>> {
    return request.get('/api/orders', { params });
  },
  detail(id: string): Promise<Order> {
    return request.get(`/api/orders/${id}`);
  },
  create(data: Partial<Order>): Promise<Order> {
    return request.post('/api/orders', data);
  },
  updateStatus(id: string, status: string, remark?: string) {
    return request.put(`/api/orders/${id}/status`, { status, remark });
  },
  importExcel(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request.post('/api/orders/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
