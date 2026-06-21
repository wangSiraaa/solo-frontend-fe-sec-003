<template>
  <div>
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">全链路追溯</span>
      </div>

      <el-form :inline="true" :model="searchForm" style="margin-bottom: 20px">
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item label="申报单号">
          <el-input v-model="searchForm.declarationNo" placeholder="请输入申报单号" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item label="回执号">
          <el-input v-model="searchForm.receiptNo" placeholder="请输入回执号" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="doSearch">
            <el-icon><Search /></el-icon>查询追溯
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>

      <div v-if="!traceData && !loading">
        <el-empty description="请输入订单号/申报单号/回执号开始追溯" />
      </div>

      <div v-else-if="loading">
        <el-skeleton :rows="8" animated />
      </div>

      <div v-else-if="traceData">
        <el-row :gutter="16">
          <el-col :span="18">
            <div class="page-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff">
              <el-row :gutter="16">
                <el-col :span="8">
                  <div style="opacity: 0.8; font-size: 12px">追溯号</div>
                  <div style="font-size: 18px; font-weight: bold">{{ traceData.traceId }}</div>
                </el-col>
                <el-col :span="8">
                  <div style="opacity: 0.8; font-size: 12px">当前状态</div>
                  <div style="font-size: 18px; font-weight: bold">
                    <el-tag effect="dark">{{ traceData.overallStatus?.message }}</el-tag>
                  </div>
                </el-col>
                <el-col :span="8">
                  <div style="opacity: 0.8; font-size: 12px">订单号</div>
                  <div style="font-size: 18px; font-weight: bold">{{ traceData.order?.orderNo }}</div>
                </el-col>
              </el-row>
            </div>

            <el-tabs v-model="activeTab">
              <el-tab-pane label="订单信息" name="order">
                <el-descriptions :column="3" border>
                  <el-descriptions-item label="订单号">{{ traceData.order?.orderNo }}</el-descriptions-item>
                  <el-descriptions-item label="平台">{{ traceData.order?.platform }}</el-descriptions-item>
                  <el-descriptions-item label="店铺">{{ traceData.order?.shopName }}</el-descriptions-item>
                  <el-descriptions-item label="总金额">
                    {{ traceData.order?.currency }} {{ Number(traceData.order?.totalAmount || 0).toFixed(2) }}
                  </el-descriptions-item>
                  <el-descriptions-item label="状态">
                    <el-tag>{{ traceData.order?.status }}</el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="含禁限类">
                    <el-tag :type="traceData.order?.hasRestrictedItems ? 'danger' : 'success'">
                      {{ traceData.order?.hasRestrictedItems ? '是' : '否' }}
                    </el-tag>
                  </el-descriptions-item>
                </el-descriptions>
                <el-divider>商品明细</el-divider>
                <el-table :data="traceData.order?.items || []" border size="small">
                  <el-table-column prop="sku" label="SKU" width="130" />
                  <el-table-column prop="name" label="商品名称" min-width="150" />
                  <el-table-column label="HS编码" width="130">
                    <template #default="{ row }">{{ row.classification?.hsCode || '-' }}</template>
                  </el-table-column>
                  <el-table-column label="归类状态" width="100">
                    <template #default="{ row }">
                      <el-tag v-if="row.classification" type="success">已归类</el-tag>
                      <el-tag v-else type="warning">未归类</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="禁限类" width="80">
                    <template #default="{ row }">
                      <el-tag v-if="row.classification?.isRestricted" type="danger">是</el-tag>
                      <el-tag v-else type="success">否</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="quantity" label="数量" width="80" />
                  <el-table-column label="单价" width="120">
                    <template #default="{ row }">{{ row.currency }} {{ Number(row.unitPrice).toFixed(2) }}</template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>

              <el-tab-pane label="申报链路" name="declaration">
                <div v-if="!traceData.declarationChain?.length">
                  <el-empty description="暂无申报记录" />
                </div>
                <el-steps
                  v-else
                  direction="vertical"
                  :active="traceData.declarationChain.length"
                  finish-status="success"
                >
                  <el-step
                    v-for="(chain, idx) in traceData.declarationChain"
                    :key="chain.declaration.id"
                    :title="`申报单 ${chain.declaration.declarationNo} (v${chain.declaration.version})`"
                    :description="chain.declaration.declarationType === 'redeclare' ? '重新申报' : '首次申报'"
                    :status="chain.declaration.status === 'cleared' || chain.declaration.status === 'accepted' ? 'success' : chain.declaration.status === 'returned' ? 'error' : 'process'"
                  >
                    <template #icon>
                      <el-icon :size="18">
                        <Tickets v-if="chain.declaration.status !== 'returned'" />
                        <CircleClose v-else />
                      </el-icon>
                    </template>
                    <div style="padding: 10px 0">
                      <el-descriptions :column="2" size="small" border>
                        <el-descriptions-item label="状态">
                          <el-tag :type="getStatusType(DeclarationStatusOptions, chain.declaration.status) as any">
                            {{ getStatusLabel(DeclarationStatusOptions, chain.declaration.status) }}
                          </el-tag>
                          <el-tag v-if="chain.declaration.isLocked" type="info" style="margin-left: 4px">已锁定</el-tag>
                        </el-descriptions-item>
                        <el-descriptions-item label="总金额">
                          {{ chain.declaration.currency }} {{ Number(chain.declaration.totalValue || 0).toFixed(2) }}
                        </el-descriptions-item>
                        <el-descriptions-item label="商品项" :span="2">{{ chain.items?.length || 0 }}项</el-descriptions-item>
                      </el-descriptions>

                      <el-divider v-if="chain.receipts?.length">关联回执</el-divider>
                      <div v-if="chain.receipts?.length">
                        <el-timeline>
                          <el-timeline-item
                            v-for="r in chain.receipts"
                            :key="r.id || r._id"
                            :timestamp="formatDate(r.receiptDate || r.createdAt)"
                            :type="r.status === 'returned' ? 'danger' : r.status === 'accepted' ? 'success' : r.status === 'cleared' ? 'success' : 'warning'"
                          >
                            <el-card shadow="never" size="small">
                              <strong>回执 {{ r.receiptNo }}</strong>
                              <el-tag
                                :type="r.status === 'returned' ? 'danger' : r.status === 'accepted' ? 'success' : r.status === 'cleared' ? 'success' : 'warning'"
                                style="margin-left: 8px"
                                size="small"
                              >
                                {{ getStatusLabel(ReceiptStatusOptions, r.status) }}
                              </el-tag>
                              <div v-if="r.status === 'returned' && r.returnReasons?.length" style="margin-top: 8px">
                                <el-alert
                                  v-for="(reason, ridx) in r.returnReasons"
                                  :key="ridx"
                                  type="error"
                                  :closable="false"
                                  size="small"
                                  style="margin-bottom: 4px"
                                >
                                  <strong>[{{ reason.code }}]</strong> {{ reason.message }}
                                </el-alert>
                              </div>
                            </el-card>
                          </el-timeline-item>
                        </el-timeline>
                      </div>

                      <el-divider v-if="chain.versionHistory?.length">版本变更</el-divider>
                      <div v-if="chain.versionHistory?.length">
                        <el-timeline>
                          <el-timeline-item
                            v-for="vh in chain.versionHistory"
                            :key="vh.id"
                            :timestamp="formatDate(vh.createdAt)"
                            type="warning"
                          >
                            <el-card shadow="never" size="small">
                              <strong>v{{ vh.oldVersion }} → v{{ vh.newVersion }}</strong>
                              <el-tag size="small" style="margin-left: 8px">
                                {{ ReasonTypeOptions.find((r) => r.value === vh.reasonType)?.label || vh.reasonType }}
                              </el-tag>
                              <div style="margin-top: 8px; color: #e6a23c">
                                差异说明：{{ vh.differenceNote || '-' }}
                              </div>
                              <div style="margin-top: 4px; font-size: 12px; color: #909399">
                                表头变更：{{ vh.headDiffs?.length || 0 }}项 &nbsp;|&nbsp;
                                商品修改：{{ vh.itemsModified?.length || 0 }}项 &nbsp;|&nbsp;
                                新增：{{ vh.itemsAdded?.length || 0 }}项 &nbsp;|&nbsp;
                                删除：{{ vh.itemsDeleted?.length || 0 }}项
                              </div>
                            </el-card>
                          </el-timeline-item>
                        </el-timeline>
                      </div>
                    </div>
                  </el-step>
                </el-steps>
              </el-tab-pane>

              <el-tab-pane label="时间线" name="timeline">
                <el-timeline>
                  <el-timeline-item
                    v-for="(event, idx) in traceData.timeline"
                    :key="idx"
                    :timestamp="formatDate(event.time)"
                    :type="event.type.includes('return') ? 'danger' : event.type.includes('accept') || event.type.includes('clear') ? 'success' : event.type.includes('submit') ? 'primary' : 'warning'"
                  >
                    <h4 style="margin: 0; margin-bottom: 6px">
                      <el-icon><Reading /></el-icon>
                      {{ event.typeName }}
                    </h4>
                    <p style="margin: 0; color: #606266">{{ event.description }}</p>
                    <div style="margin-top: 6px; font-size: 12px; color: #909399">
                      操作人：{{ event.operator || 'system' }}
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </el-tab-pane>
            </el-tabs>
          </el-col>

          <el-col :span="6">
            <div class="page-card">
              <div class="page-title" style="margin-bottom: 16px">快捷入口</div>
              <div style="display: flex; flex-direction: column; gap: 10px">
                <el-button type="primary" @click="goOrder">
                  <el-icon><View /></el-icon>查看订单
                </el-button>
                <el-button
                  v-for="chain in traceData.declarationChain"
                  :key="chain.declaration.id"
                  @click="goDeclaration(chain.declaration.id)"
                >
                  <el-icon><Tickets /></el-icon>申报单 {{ chain.declaration.declarationNo }}
                </el-button>
              </div>
            </div>

            <div class="page-card">
              <div class="page-title" style="margin-bottom: 16px">链路统计</div>
              <el-descriptions :column="1" size="small" border>
                <el-descriptions-item label="申报次数">
                  {{ traceData.declarationChain?.length || 0 }}
                </el-descriptions-item>
                <el-descriptions-item label="退单次数">
                  {{ traceData.declarationChain?.filter((c: any) => c.declaration.status === 'returned').length || 0 }}
                </el-descriptions-item>
                <el-descriptions-item label="回执总数">
                  {{ traceData.declarationChain?.reduce((sum: number, c: any) => sum + (c.receipts?.length || 0), 0) || 0 }}
                </el-descriptions-item>
                <el-descriptions-item label="版本变更数">
                  {{ traceData.declarationChain?.reduce((sum: number, c: any) => sum + (c.versionHistory?.length || 0), 0) || 0 }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  Search,
  Refresh,
  Tickets,
  CircleClose,
  Reading,
  View,
} from '@element-plus/icons-vue';
import { traceApi } from '@/api';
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

const loading = ref(false);
const traceData = ref<any>(null);
const activeTab = ref('order');

const searchForm = reactive({
  orderNo: '',
  declarationNo: '',
  receiptNo: '',
});

async function doSearch() {
  const { orderId, declarationId, receiptId } = route.query;

  loading.value = true;
  try {
    let res: any;
    if (searchForm.orderNo) {
      res = await traceApi.byOrderNo(searchForm.orderNo);
    } else if (searchForm.declarationNo) {
      res = await traceApi.byDeclarationNo(searchForm.declarationNo);
    } else if (searchForm.receiptNo) {
      res = await traceApi.byReceiptId(searchForm.receiptNo);
    } else if (orderId) {
      res = await traceApi.byOrderId(orderId as string);
    } else if (declarationId) {
      res = await traceApi.byDeclarationId(declarationId as string);
    } else if (receiptId) {
      res = await traceApi.byReceiptId(receiptId as string);
    }
    traceData.value = res;
  } finally {
    loading.value = false;
  }
}

function resetSearch() {
  searchForm.orderNo = '';
  searchForm.declarationNo = '';
  searchForm.receiptNo = '';
  traceData.value = null;
}

function goOrder() {
  if (!traceData.value?.order) return;
  const id = traceData.value.order.id || traceData.value.order._id;
  router.push(`/orders/${id}`);
}

function goDeclaration(id: string) {
  router.push(`/declarations/${id}`);
}

onMounted(() => {
  const { orderId, declarationId, receiptId } = route.query;
  if (orderId || declarationId || receiptId) {
    doSearch();
  }
});
</script>
