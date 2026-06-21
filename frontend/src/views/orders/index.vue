<template>
  <div>
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">订单管理</span>
      </div>

      <div class="filter-bar">
        <el-form :inline="true" :model="queryForm">
          <el-form-item label="订单号">
            <el-input v-model="queryForm.orderNo" placeholder="请输入订单号" clearable />
          </el-form-item>
          <el-form-item label="平台">
            <el-input v-model="queryForm.platform" placeholder="请输入平台" clearable />
          </el-form-item>
          <el-form-item label="店铺">
            <el-input v-model="queryForm.shopName" placeholder="请输入店铺" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryForm.status" placeholder="请选择状态" clearable>
              <el-option
                v-for="opt in OrderStatusOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
            />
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

      <div class="toolbar">
        <el-button type="primary" @click="showImportDialog = true">
          <el-icon><Upload /></el-icon>Excel导入
        </el-button>
        <el-button @click="loadData">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="platform" label="平台" width="100" />
        <el-table-column prop="shopName" label="店铺" width="120" />
        <el-table-column prop="receiver.name" label="收件人" width="100">
          <template #default="{ row }">{{ row.receiver?.name }}</template>
        </el-table-column>
        <el-table-column prop="receiver.country" label="国家" width="80">
          <template #default="{ row }">{{ row.receiver?.country }}</template>
        </el-table-column>
        <el-table-column label="商品数量" width="100">
          <template #default="{ row }">{{ row.items?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="120">
          <template #default="{ row }">
            {{ row.currency }} {{ row.totalAmount?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="禁限类商品" width="110">
          <template #default="{ row }">
            <el-tag v-if="row.hasRestrictedItems" type="danger">含禁限类</el-tag>
            <el-tag v-else type="success">正常</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(OrderStatusOptions, row.status) as any">
              {{ getStatusLabel(OrderStatusOptions, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下单时间" width="160">
          <template #default="{ row }">{{ formatDate(row.orderDate) }}</template>
        </el-table-column>
        <el-table-column label="导入时间" width="160">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link @click="goDetail(row)">
                <el-icon><View /></el-icon>详情
              </el-button>
              <el-button type="success" link @click="generateDeclaration(row)" :disabled="row.hasRestrictedItems">
                <el-icon><DocumentAdd /></el-icon>生成申报
              </el-button>
              <el-button type="primary" link @click="traceOrder(row)">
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

    <el-dialog v-model="showImportDialog" title="导入订单" width="500px">
      <el-upload
        drag
        action=""
        :auto-upload="false"
        :on-change="handleFileChange"
        accept=".xlsx,.xls"
        :limit="1"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将 Excel 文件拖到此处，或 <em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">支持 .xlsx, .xls 格式，包含订单号、平台、店铺名称等列</div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="showImportDialog = false">取消</el-button>
        <el-button type="primary" @click="doImport" :disabled="!importFile">确认导入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { UploadFilled, Search, Refresh, Upload, View, DocumentAdd, Connection } from '@element-plus/icons-vue';
import { orderApi, declarationApi } from '@/api';
import type { Order } from '@/api/order';
import { OrderStatusOptions, getStatusLabel, getStatusType, formatDate } from '@/types';

const router = useRouter();

const loading = ref(false);
const tableData = ref<Order[]>([]);
const total = ref(0);
const dateRange = ref<string[]>([]);
const showImportDialog = ref(false);
const importFile = ref<File | null>(null);

const queryForm = reactive({
  orderNo: '',
  platform: '',
  shopName: '',
  status: '',
  page: 1,
  pageSize: 20,
});

async function loadData() {
  loading.value = true;
  try {
    const params: any = { ...queryForm };
    if (dateRange.value?.length === 2) {
      params.startDate = dateRange.value[0];
      params.endDate = dateRange.value[1];
    }
    const res: any = await orderApi.list(params);
    tableData.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryForm.orderNo = '';
  queryForm.platform = '';
  queryForm.shopName = '';
  queryForm.status = '';
  queryForm.page = 1;
  dateRange.value = [];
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

function goDetail(row: Order) {
  const id = row._id || row.id;
  router.push(`/orders/${id}`);
}

async function generateDeclaration(row: Order) {
  if (row.hasRestrictedItems) {
    ElMessage.warning('该订单包含禁限类商品，无法生成申报单');
    return;
  }
  try {
    await ElMessageBox.confirm(`确认根据订单 ${row.orderNo} 生成申报单？`, '提示', {
      type: 'info',
    });
    const orderId = row._id || row.id;
    const res: any = await declarationApi.generateFromOrder({
      orderId: orderId as string,
      createdBy: 'admin',
    });
    ElMessage.success(`申报单 ${res.declarationNo} 生成成功`);
    router.push(`/declarations/${res.id}`);
  } catch (e: any) {
    if (e?.message !== 'cancel') {
      ElMessage.error(e?.response?.data?.message || e.message || '生成失败');
    }
  }
}

function traceOrder(row: Order) {
  const orderId = row._id || row.id;
  router.push({ path: '/trace', query: { orderId: orderId as string } });
}

function handleFileChange(file: any) {
  importFile.value = file.raw;
}

async function doImport() {
  if (!importFile.value) return;
  loading.value = true;
  try {
    const res: any = await orderApi.importExcel(importFile.value);
    ElMessage.success(`导入完成：成功 ${res.success} 条，失败 ${res.failed} 条`);
    if (res.errors?.length) {
      console.error('导入错误:', res.errors);
    }
    showImportDialog.value = false;
    importFile.value = null;
    loadData();
  } finally {
    loading.value = false;
  }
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
