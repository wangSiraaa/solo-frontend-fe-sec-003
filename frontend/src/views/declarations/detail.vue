<template>
  <div v-if="declaration">
    <div class="page-card">
      <div class="page-header">
        <div>
          <span class="page-title">申报单详情</span>
          <el-tag style="margin-left: 12px" size="large" :type="getStatusType(DeclarationStatusOptions, declaration.status) as any">
            {{ getStatusLabel(DeclarationStatusOptions, declaration.status) }}
          </el-tag>
          <el-tag v-if="declaration.isLocked" type="info" size="large" style="margin-left: 8px">
            已锁定（{{ declaration.lockReason || '-' }}）
          </el-tag>
        </div>
        <div>
          <el-button @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>返回
          </el-button>
          <el-button
            type="success"
            @click="submitDeclaration"
            :disabled="!['draft', 'returned'].includes(declaration.status) || declaration.isLocked"
          >
            <el-icon><Promotion /></el-icon>提交海关
          </el-button>
          <el-button type="warning" @click="openRedeclare" :disabled="declaration.status !== 'returned'">
            <el-icon><RefreshRight /></el-icon>重新申报
          </el-button>
          <el-button type="primary" @click="goTrace">
            <el-icon><Connection /></el-icon>链路追溯
          </el-button>
        </div>
      </div>

      <el-descriptions :column="3" border>
        <el-descriptions-item label="申报单号">{{ declaration.declarationNo }}</el-descriptions-item>
        <el-descriptions-item label="版本">v{{ declaration.version }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          {{ declaration.declarationType === 'redeclare' ? '重新申报' : '正常申报' }}
        </el-descriptions-item>
        <el-descriptions-item label="关联订单号">{{ declaration.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="父申报单">
          <span v-if="declaration.parentDeclarationId">{{ declaration.parentDeclarationId }}</span>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="进出口">{{ declaration.ieFlag === 'E' ? '出口' : '进口' }}</el-descriptions-item>
        <el-descriptions-item label="贸易方式">{{ declaration.tradeMode }}</el-descriptions-item>
        <el-descriptions-item label="申报单位">{{ declaration.declarantName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="目的国">{{ declaration.destinationCountry || '-' }}</el-descriptions-item>
        <el-descriptions-item label="海关代码">{{ declaration.customsCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="口岸代码">{{ declaration.portCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="运输方式">{{ declaration.transportMode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="总金额">
          {{ declaration.currency }} {{ Number(declaration.totalValue || 0).toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="币制">{{ declaration.currency }}</el-descriptions-item>
        <el-descriptions-item label="包裹数">{{ declaration.totalPackageCount }}</el-descriptions-item>
        <el-descriptions-item label="含禁限类">
          <el-tag :type="declaration.hasRestrictedItems ? 'danger' : 'success'">
            {{ declaration.hasRestrictedItems ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDate(declaration.submittedAt) || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(declaration.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ declaration.remark || '-' }}</el-descriptions-item>
        <el-descriptions-item v-if="declaration.differenceNote" label="差异说明" :span="3" type="warning">
          {{ declaration.differenceNote }}
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="page-card">
      <div class="page-title" style="margin-bottom: 16px">申报明细</div>
      <el-table :data="declaration.items" border stripe>
        <el-table-column prop="lineNo" label="项号" width="60" />
        <el-table-column prop="productSku" label="SKU" width="130" />
        <el-table-column prop="productName" label="商品名称" min-width="150" />
        <el-table-column prop="hsCode" label="HS编码" width="130" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag
              :type="row.itemStatus === 'error' ? 'danger' : row.itemStatus === 'warning' ? 'warning' : 'success'"
              size="small"
            >
              {{ row.itemStatus === 'error' ? '异常' : row.itemStatus === 'warning' ? '警告' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="禁限" width="70">
          <template #default="{ row }">
            <el-tag v-if="row.isRestricted" type="danger" size="small">是</el-tag>
            <el-tag v-else type="success" size="small">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="100">
          <template #default="{ row }">
            {{ row.quantity }} {{ row.unit1 }}
          </template>
        </el-table-column>
        <el-table-column label="单价" width="120">
          <template #default="{ row }">
            {{ row.currency || declaration.currency }} {{ Number(row.unitPrice || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="总价" width="130">
          <template #default="{ row }">
            {{ row.currency || declaration.currency }} {{ Number(row.totalPrice || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="originCountry" label="原产国" width="90" />
        <el-table-column prop="brand" label="品牌" width="90" />
        <el-table-column prop="model" label="型号" width="100" />
        <el-table-column label="申报要素" min-width="200">
          <template #default="{ row }">
            <div v-if="row.declarationElements?.length">
              <el-tag
                v-for="(el, idx) in row.declarationElements.slice(0, 3)"
                :key="idx"
                size="small"
                style="margin: 2px"
              >
                {{ el.name }}: {{ el.value }}
              </el-tag>
              <el-tag v-if="row.declarationElements.length > 3" size="small" type="info">
                +{{ row.declarationElements.length - 3 }}
              </el-tag>
            </div>
            <span v-else style="color: #909399">未配置</span>
          </template>
        </el-table-column>
        <el-table-column label="状态说明" width="150">
          <template #default="{ row }">{{ row.statusMessage || '-' }}</template>
        </el-table-column>
      </el-table>
    </div>

    <el-tabs v-model="activeTab" class="detail-tabs">
      <el-tab-pane label="版本历史" name="version">
        <el-alert
          v-if="versionHistory.length === 0"
          title="暂无版本变更记录"
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom: 16px"
        />
        <el-timeline v-else>
          <el-timeline-item
            v-for="(v, idx) in versionHistory"
            :key="v.id"
            :timestamp="formatDate(v.createdAt)"
            placement="top"
          >
            <el-card shadow="never">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px">
                <strong>v{{ v.oldVersion }} → v{{ v.newVersion }}</strong>
                <el-tag size="small">
                  {{ ReasonTypeOptions.find((r) => r.value === v.reasonType)?.label || v.reasonType }}
                </el-tag>
              </div>
              <el-descriptions :column="1" size="small" border>
                <el-descriptions-item label="差异说明" type="warning">{{ v.differenceNote || '-' }}</el-descriptions-item>
                <el-descriptions-item label="操作人">{{ v.createdBy || '-' }}</el-descriptions-item>
              </el-descriptions>

              <el-divider v-if="v.headDiffs?.length">表头变更</el-divider>
              <el-table v-if="v.headDiffs?.length" :data="v.headDiffs" border size="small">
                <el-table-column prop="fieldName" label="字段" width="120" />
                <el-table-column prop="oldValue" label="原值" />
                <el-table-column prop="newValue" label="新值" />
                <el-table-column label="类型" width="90">
                  <template #default="{ row }">
                    <el-tag size="small" :type="row.changeType === 'modified' ? 'warning' : row.changeType === 'added' ? 'success' : 'info'">
                      {{ row.changeType === 'modified' ? '修改' : row.changeType === 'added' ? '新增' : '删除' }}
                    </el-tag>
                  </template>
                </el-table-column>
              </el-table>

              <el-divider v-if="v.itemsModified?.length">商品修改</el-divider>
              <div v-if="v.itemsModified?.length">
                <el-collapse>
                  <el-collapse-item v-for="(m, mIdx) in v.itemsModified" :key="mIdx" :title="`项号 ${m.lineNo} (SKU: ${m.sku})`">
                    <el-table :data="m.diffs" border size="small">
                      <el-table-column prop="fieldName" label="字段" width="120" />
                      <el-table-column prop="oldValue" label="原值" />
                      <el-table-column prop="newValue" label="新值" />
                      <el-table-column label="变更类型" width="90">
                        <template #default="{ row }">
                          <el-tag size="small" :type="row.changeType === 'modified' ? 'warning' : 'success'">
                            {{ row.changeType === 'modified' ? '修改' : '新增' }}
                          </el-tag>
                        </template>
                      </el-table-column>
                    </el-table>
                  </el-collapse-item>
                </el-collapse>
              </div>

              <el-divider v-if="v.itemsAdded?.length">商品新增</el-divider>
              <el-table v-if="v.itemsAdded?.length" :data="v.itemsAdded" border size="small">
                <el-table-column prop="lineNo" label="项号" width="70" />
                <el-table-column prop="productSku" label="SKU" width="130" />
                <el-table-column prop="productName" label="商品名称" />
              </el-table>

              <el-divider v-if="v.itemsDeleted?.length">商品删除</el-divider>
              <el-table v-if="v.itemsDeleted?.length" :data="v.itemsDeleted" border size="small">
                <el-table-column prop="lineNo" label="项号" width="70" />
                <el-table-column prop="productSku" label="SKU" width="130" />
                <el-table-column prop="productName" label="商品名称" />
              </el-table>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </el-tab-pane>

      <el-tab-pane label="海关回执" name="receipt">
        <div class="toolbar">
          <el-button type="primary" @click="showReceiptDialog = true">
            <el-icon><Plus /></el-icon>录入回执
          </el-button>
        </div>
        <el-alert
          v-if="receipts.length === 0"
          title="暂无海关回执记录"
          type="info"
          show-icon
          :closable="false"
        />
        <el-timeline v-else>
          <el-timeline-item
            v-for="r in receipts"
            :key="r._id || r.id"
            :timestamp="formatDate(r.receiptDate || r.createdAt)"
            placement="top"
            :type="r.status === 'returned' ? 'danger' : r.status === 'accepted' ? 'success' : r.status === 'cleared' ? 'success' : 'warning'"
          >
            <el-card shadow="never">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px">
                <div>
                  <strong>回执号：{{ r.receiptNo }}</strong>
                  <el-tag
                    :type="r.status === 'returned' ? 'danger' : r.status === 'accepted' ? 'success' : r.status === 'cleared' ? 'success' : 'warning'"
                    style="margin-left: 10px"
                  >
                    {{ getStatusLabel(ReceiptStatusOptions, r.status) }}
                  </el-tag>
                </div>
                <span style="color: #909399; font-size: 12px">
                  {{ r.customsOffice || '' }} {{ r.customsOfficer ? ' / ' + r.customsOfficer : '' }}
                </span>
              </div>

              <div v-if="r.status === 'returned' && r.returnReasons?.length" style="margin-top: 10px">
                <el-alert title="退单原因" type="error" :closable="false" show-icon>
                  <ul style="padding-left: 20px; margin: 0">
                    <li v-for="(reason, idx) in r.returnReasons" :key="idx">
                      <strong>[{{ reason.code }}]</strong> {{ reason.message }}
                      <span v-if="reason.field" style="color: #e6a23c; margin-left: 8px">字段：{{ reason.field }}</span>
                      <div v-if="reason.suggestion" style="color: #67c23a; font-size: 12px">
                        建议：{{ reason.suggestion }}
                      </div>
                    </li>
                  </ul>
                </el-alert>
              </div>

              <el-descriptions :column="2" size="small" style="margin-top: 10px">
                <el-descriptions-item label="退回项数">{{ r.totalReturnedItems || 0 }}</el-descriptions-item>
                <el-descriptions-item label="放行项数">{{ r.totalClearedItems || 0 }}</el-descriptions-item>
              </el-descriptions>

              <div v-if="r.remark" style="margin-top: 10px; color: #606266">备注：{{ r.remark }}</div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="showRedeclare" title="重新申报（必须填写差异说明）" width="600px">
      <el-form :model="redeclearForm" label-width="110px">
        <el-form-item label="差异原因类型" required>
          <el-select v-model="redeclearForm.reasonType" placeholder="请选择" style="width: 100%">
            <el-option v-for="opt in ReasonTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="差异说明" required>
          <el-input
            v-model="redeclearForm.differenceNote"
            type="textarea"
            :rows="5"
            placeholder="请详细说明与上一版本的差异内容，海关要求必须留存差异记录"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRedeclare = false">取消</el-button>
        <el-button type="primary" @click="doRedeclare">确认重新申报</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showReceiptDialog" title="录入海关回执" width="650px">
      <el-form :model="receiptForm" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="回执号" required>
              <el-input v-model="receiptForm.receiptNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="回执状态" required>
              <el-select v-model="receiptForm.status" style="width: 100%">
                <el-option
                  v-for="opt in ReceiptStatusOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="海关">
              <el-input v-model="receiptForm.customsOffice" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关员">
              <el-input v-model="receiptForm.customsOfficer" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="退单项数">
              <el-input-number v-model="receiptForm.totalReturnedItems" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="放行项数">
              <el-input-number v-model="receiptForm.totalClearedItems" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider v-if="receiptForm.status === 'returned'">退单原因</el-divider>
        <div v-if="receiptForm.status === 'returned'">
          <div style="margin-bottom: 10px">
            <el-button size="small" type="primary" @click="addReturnReason">
              <el-icon><Plus /></el-icon>添加原因
            </el-button>
          </div>
          <el-table :data="receiptForm.returnReasons" border size="small">
            <el-table-column label="错误码" width="100">
              <template #default="{ row }">
                <el-input v-model="row.code" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="原因描述">
              <template #default="{ row }">
                <el-input v-model="row.message" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="关联字段" width="110">
              <template #default="{ row }">
                <el-input v-model="row.field" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="处理建议" width="160">
              <template #default="{ row }">
                <el-input v-model="row.suggestion" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="70">
              <template #default="{ $index }">
                <el-button type="danger" link size="small" @click="removeReturnReason($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <el-form-item label="备注" style="margin-top: 16px">
          <el-input v-model="receiptForm.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showReceiptDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReceipt">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  ArrowLeft,
  Promotion,
  RefreshRight,
  Connection,
  Plus,
} from '@element-plus/icons-vue';
import { declarationApi, receiptApi } from '@/api';
import type { Declaration, VersionDiff } from '@/api/declaration';
import type { CustomsReceipt } from '@/api/receipt';
import {
  DeclarationStatusOptions,
  ReceiptStatusOptions,
  ReasonTypeOptions,
  getStatusLabel,
  getStatusType,
  formatDate,
} from '@/types';

const route = useRoute();
const router = useRouter();

const declaration = ref<Declaration | null>(null);
const versionHistory = ref<VersionDiff[]>([]);
const receipts = ref<CustomsReceipt[]>([]);
const activeTab = ref('version');
const showRedeclare = ref(false);
const showReceiptDialog = ref(false);

const redeclearForm = reactive({
  reasonType: 'redeclare',
  differenceNote: '',
});

const receiptForm = reactive<any>({
  receiptNo: '',
  status: 'accepted',
  customsOffice: '',
  customsOfficer: '',
  totalReturnedItems: 0,
  totalClearedItems: 0,
  returnReasons: [] as any[],
  remark: '',
});

async function loadData() {
  const id = route.params.id as string;
  declaration.value = await declarationApi.detail(id);
  versionHistory.value = await declarationApi.versionHistory(id);
  receipts.value = await receiptApi.byDeclaration(id);
}

async function submitDeclaration() {
  if (!declaration.value) return;
  try {
    await declarationApi.submit(declaration.value.id, 'admin');
    ElMessage.success('提交成功');
    loadData();
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '提交失败');
  }
}

function openRedeclare() {
  redeclearForm.reasonType = 'redeclare';
  redeclearForm.differenceNote = '';
  showRedeclare.value = true;
}

async function doRedeclare() {
  if (!declaration.value) return;
  if (!redeclearForm.differenceNote.trim()) {
    ElMessage.warning('请填写差异说明');
    return;
  }
  try {
    const res: any = await declarationApi.redeclare(declaration.value.id, {
      differenceNote: redeclearForm.differenceNote,
      reasonType: redeclearForm.reasonType as any,
      createdBy: 'admin',
    });
    ElMessage.success(`重新申报成功，新申报单：${res.declarationNo}`);
    showRedeclare.value = false;
    router.push(`/declarations/${res.id}`);
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '操作失败');
  }
}

function addReturnReason() {
  receiptForm.returnReasons.push({ code: '', message: '', field: '', suggestion: '' });
}

function removeReturnReason(idx: number) {
  receiptForm.returnReasons.splice(idx, 1);
}

async function submitReceipt() {
  if (!declaration.value) return;
  if (!receiptForm.receiptNo) {
    ElMessage.warning('请填写回执号');
    return;
  }
  try {
    await receiptApi.create({
      ...receiptForm,
      declarationId: declaration.value.id,
      declarationNo: declaration.value.declarationNo,
      declarationVersion: declaration.value.version,
      receiptDate: new Date(),
    });
    ElMessage.success('回执录入成功');
    showReceiptDialog.value = false;
    receiptForm.receiptNo = '';
    receiptForm.status = 'accepted';
    receiptForm.customsOffice = '';
    receiptForm.customsOfficer = '';
    receiptForm.totalReturnedItems = 0;
    receiptForm.totalClearedItems = 0;
    receiptForm.returnReasons = [];
    receiptForm.remark = '';
    loadData();
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '录入失败');
  }
}

function goTrace() {
  router.push({ path: '/trace', query: { declarationId: declaration.value?.id } });
}

onMounted(loadData);
</script>

<style scoped>
.detail-tabs {
  margin-top: 0;
}
.detail-tabs :deep(.el-tabs__content) {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
}
</style>
