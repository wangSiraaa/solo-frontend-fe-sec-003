<template>
  <div>
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">海关回执管理（客服查看退单原因）</span>
      </div>

      <div class="filter-bar">
        <el-form :inline="true" :model="queryForm">
          <el-form-item label="回执号">
            <el-input v-model="queryForm.receiptNo" placeholder="请输入回执号" clearable />
          </el-form-item>
          <el-form-item label="申报单号">
            <el-input v-model="queryForm.declarationNo" placeholder="请输入申报单号" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryForm.status" placeholder="请选择" clearable>
              <el-option
                v-for="opt in ReceiptStatusOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadData">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button @click="resetQuery">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="receiptNo" label="回执号" width="200" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 'returned' ? 'danger' : row.status === 'accepted' ? 'success' : row.status === 'cleared' ? 'success' : 'warning'"
            >
              {{ getStatusLabel(ReceiptStatusOptions, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="declarationNo" label="申报单号" width="200" />
        <el-table-column label="版本" width="80">
          <template #default="{ row }">v{{ row.declarationVersion }}</template>
        </el-table-column>
        <el-table-column prop="customsOffice" label="海关" width="120" />
        <el-table-column prop="customsOfficer" label="关员" width="100" />
        <el-table-column label="退单项" width="90">
          <template #default="{ row }">{{ row.totalReturnedItems || 0 }}</template>
        </el-table-column>
        <el-table-column label="放行项" width="90">
          <template #default="{ row }">{{ row.totalClearedItems || 0 }}</template>
        </el-table-column>
        <el-table-column label="回执时间" width="160">
          <template #default="{ row }">{{ formatDate(row.receiptDate || row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link @click="showDetail(row)">
                <el-icon><View /></el-icon>查看详情
              </el-button>
              <el-button type="success" link @click="goDeclaration(row)">
                <el-icon><Tickets /></el-icon>查看申报单
              </el-button>
              <el-button type="primary" link @click="goTrace(row)">
                <el-icon><Connection /></el-icon>追溯
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pagination"
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="queryForm.pageSize"
        :current-page="queryForm.page"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <el-dialog v-model="detailVisible" title="回执详情" width="650px">
      <div v-if="currentReceipt">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="回执号">{{ currentReceipt.receiptNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag
              :type="currentReceipt.status === 'returned' ? 'danger' : currentReceipt.status === 'accepted' ? 'success' : currentReceipt.status === 'cleared' ? 'success' : 'warning'"
            >
              {{ getStatusLabel(ReceiptStatusOptions, currentReceipt.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申报单号">{{ currentReceipt.declarationNo }}</el-descriptions-item>
          <el-descriptions-item label="版本">v{{ currentReceipt.declarationVersion }}</el-descriptions-item>
          <el-descriptions-item label="海关">{{ currentReceipt.customsOffice || '-' }}</el-descriptions-item>
          <el-descriptions-item label="关员">{{ currentReceipt.customsOfficer || '-' }}</el-descriptions-item>
          <el-descriptions-item label="退单项">{{ currentReceipt.totalReturnedItems || 0 }}</el-descriptions-item>
          <el-descriptions-item label="放行项">{{ currentReceipt.totalClearedItems || 0 }}</el-descriptions-item>
          <el-descriptions-item label="回执时间" :span="2">
            {{ formatDate(currentReceipt.receiptDate || currentReceipt.createdAt) }}
          </el-descriptions-item>
        </el-descriptions>

        <el-divider v-if="currentReceipt.status === 'returned' && currentReceipt.returnReasons?.length">
          退单原因
        </el-divider>
        <div v-if="currentReceipt.status === 'returned' && currentReceipt.returnReasons?.length">
          <el-alert
            v-for="(r, idx) in currentReceipt.returnReasons"
            :key="idx"
            type="error"
            :closable="false"
            show-icon
            style="margin-bottom: 10px"
          >
            <template #title>
              <strong>[{{ r.code }}]</strong> {{ r.message }}
            </template>
            <div v-if="r.field" style="font-size: 12px; margin-top: 4px">
              <span style="color: #e6a23c">关联字段：</span>{{ r.field }}
            </div>
            <div v-if="r.suggestion" style="font-size: 12px; margin-top: 4px">
              <span style="color: #67c23a">处理建议：</span>{{ r.suggestion }}
            </div>
          </el-alert>
        </div>

        <div v-if="currentReceipt.remark" style="margin-top: 16px">
          <strong>备注：</strong>{{ currentReceipt.remark }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Search, Refresh, View, Tickets, Connection } from '@element-plus/icons-vue';
import { receiptApi } from '@/api';
import type { CustomsReceipt } from '@/api/receipt';
import { ReceiptStatusOptions, getStatusLabel, formatDate } from '@/types';

const router = useRouter();

const loading = ref(false);
const tableData = ref<CustomsReceipt[]>([]);
const total = ref(0);
const detailVisible = ref(false);
const currentReceipt = ref<CustomsReceipt | null>(null);

const queryForm = reactive({
  receiptNo: '',
  declarationNo: '',
  declarationId: '',
  status: '',
  page: 1,
  pageSize: 20,
});

async function loadData() {
  loading.value = true;
  try {
    const res: any = await receiptApi.list(queryForm);
    tableData.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryForm.receiptNo = '';
  queryForm.declarationNo = '';
  queryForm.status = '';
  queryForm.page = 1;
  loadData();
}

function handlePageChange(page: number) {
  queryForm.page = page;
  loadData();
}

function handleSizeChange(size: number) {
  queryForm.pageSize = size;
  queryForm.page = 1;
  loadData();
}

function showDetail(row: CustomsReceipt) {
  currentReceipt.value = row;
  detailVisible.value = true;
}

function goDeclaration(row: CustomsReceipt) {
  router.push(`/declarations/${row.declarationId}`);
}

function goTrace(row: CustomsReceipt) {
  const rid = row._id || row.id;
  router.push({ path: '/trace', query: { receiptId: rid as string } });
}

onMounted(loadData);
</script>

<style scoped>
.pagination {
  margin-top: 20px;
  justify-content: flex-end;
  display: flex;
}
</style>
