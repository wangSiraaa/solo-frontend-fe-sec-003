import request from '@/utils/request';

export const traceApi = {
  byOrderId(orderId: string) {
    return request.get(`/api/trace/order/${orderId}`);
  },
  byOrderNo(orderNo: string) {
    return request.get(`/api/trace/order-no/${orderNo}`);
  },
  byDeclarationId(declarationId: string) {
    return request.get(`/api/trace/declaration/${declarationId}`);
  },
  byDeclarationNo(declarationNo: string) {
    return request.get(`/api/trace/declaration-no/${declarationNo}`);
  },
  byReceiptId(receiptId: string) {
    return request.get(`/api/trace/receipt/${receiptId}`);
  },
  byReceiptNo(receiptNo: string) {
    return request.get(`/api/trace/receipt-no/${receiptNo}`);
  },
  bySku(sku: string) {
    return request.get(`/api/trace/sku/${sku}`);
  },
};
