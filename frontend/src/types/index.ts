export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const OrderStatusOptions = [
  { value: 'pending', label: '待处理', type: 'info' },
  { value: 'processing', label: '处理中', type: 'warning' },
  { value: 'declared', label: '已申报', type: 'primary' },
  { value: 'returned', label: '已退单', type: 'danger' },
  { value: 'completed', label: '已完成', type: 'success' },
];

export const DeclarationStatusOptions = [
  { value: 'draft', label: '草稿', type: 'info' },
  { value: 'reviewing', label: '审核中', type: 'warning' },
  { value: 'submitted', label: '已提交', type: 'primary' },
  { value: 'accepted', label: '已接受', type: 'success' },
  { value: 'returned', label: '已退单', type: 'danger' },
  { value: 'cleared', label: '已通关', type: 'success' },
  { value: 'locked', label: '已锁定', type: 'info' },
  { value: 'obsolete', label: '已作废', type: 'info' },
];

export const ReceiptStatusOptions = [
  { value: 'accepted', label: '海关接受', type: 'success' },
  { value: 'returned', label: '海关退单', type: 'danger' },
  { value: 'cleared', label: '已通关', type: 'success' },
  { value: 'inspection', label: '查验', type: 'warning' },
];

export const ClassificationStatusOptions = [
  { value: 'draft', label: '草稿', type: 'info' },
  { value: 'confirmed', label: '已确认', type: 'success' },
  { value: 'obsolete', label: '已作废', type: 'info' },
];

export const ReasonTypeOptions = [
  { value: 'redeclare', label: '重新申报' },
  { value: 'correction', label: '数据更正' },
  { value: 'supplement', label: '补充申报' },
  { value: 'other', label: '其他' },
];

export function getStatusLabel(options: any[], value: string): string {
  const opt = options.find((o) => o.value === value);
  return opt ? opt.label : value;
}

export function getStatusType(options: any[], value: string): string {
  const opt = options.find((o) => o.value === value);
  return opt ? opt.type : 'info';
}

export function formatDate(date: string | Date | undefined, fmt = 'YYYY-MM-DD HH:mm:ss'): string {
  if (!date) return '';
  const d = new Date(date);
  const map: Record<string, string> = {
    YYYY: d.getFullYear().toString(),
    MM: (d.getMonth() + 1).toString().padStart(2, '0'),
    DD: d.getDate().toString().padStart(2, '0'),
    HH: d.getHours().toString().padStart(2, '0'),
    mm: d.getMinutes().toString().padStart(2, '0'),
    ss: d.getSeconds().toString().padStart(2, '0'),
  };
  return fmt.replace(/YYYY|MM|DD|HH|mm|ss/g, (m) => map[m]);
}
