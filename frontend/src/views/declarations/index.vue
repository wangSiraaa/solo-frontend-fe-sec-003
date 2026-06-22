<template>
  <div>
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">申报单管理</span>
      </div>

      <div class="filter-bar">
        <el-form :inline="true" :model="queryForm">
          <el-form-item label="申报单号">
            <el-input v-model="queryForm.declarationNo" placeholder="请输入申报单号" clearable />
          </el-form-item>
          <el-form-item label="订单号">
            <el-input v-model="queryForm.orderNo" placeholder="请输入订单号" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryForm.status" placeholder="请选择" clearable>
              <el-option
                v-for="opt in DeclarationStatusOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="queryForm.declarationType" placeholder="请选择" clearable>
              <el-option label="正常申报" value="normal" />
              <el-option label="重新申报" value="redeclare" />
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

      <div class="toolbar">
        <el-button @click="loadData">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="declarationNo" label="申报单号" width="180" />
        <el-table-column label="版本" width="70">
          <template #default="{ row }">
            <el-tag size="small">v{{ row.version }}</el-tag>
            <el-tag v-if="row.declarationType === 'redeclare'" type="warning" size="small" style="margin-left: 4px">重报</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="关联订单号" width="160" />
        <el-table-column label="进出口" width="80">
          <template #default="{ row }">{{ row.ieFlag === 'E' ? '出口' : '进口' }}</template>
        </el-table-column>
        <el-table-column label="商品项数" width="90">
          <template #default="{ row }">{{ row.items?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="140">
          <template #default="{ row }">
            {{ row.currency }} {{ Number(row.totalValue || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="禁限类商品" width="110">
          <template #default="{ row }">
            <el-tag v-if="row.hasRestrictedItems" type="danger">含禁限类</el-tag>
            <el-tag v-else type="success">正常</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="getStatusType(DeclarationStatusOptions, row.status) as any">
              {{ getStatusLabel(DeclarationStatusOptions, row.status) }}
            </el-tag>
            <el-tag v-if="row.isLocked" type="info" size="small" style="margin-left: 4px">已锁定</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link @click="goDetail(row)">
                <el-icon><View /></el-icon>详情
              </el-button>
              <el-button
                type="success"
                link
                @click="submitDeclaration(row)"
                :disabled="!['draft', 'returned'].includes(row.status) || row.isLocked"
              >
                <el-icon><Promotion /></el-icon>提交
              </el-button>
              <el-button
                type="warning"
                link
                @click="openRedeclare(row)"
                :disabled="row.status !== 'returned'"
              >
                <el-icon><RefreshRight /></el-icon>重新申报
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

    <el-dialog v-model="showRedeclare" title="重新申报" width="600px">
      <el-form :model="redeclearForm" label-width="110px">
        <el-form-item label="差异原因类型">
          <el-select v-model="redeclearForm.reasonType" placeholder="请选择" style="width: 100%">
            <el-option v-for="opt in ReasonTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="差异说明" required>
          <el-input
            v-model="redeclearForm.differenceNote"
            type="textarea"
            :rows="5"
            placeholder="请详细说明与上一版本的差异"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRedeclare = false">取消</el-button>
        <el-button type="primary" @click="doRedeclare">确认重新申报</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Search,
  Refresh,
  View,
  Promotion,
  RefreshRight,
  Connection,
} from '@element-plus/icons-vue';
import { declarationApi } from '@/api';
import type { Declaration } from '@/api/declaration';
import { DeclarationStatusOptions, ReasonTypeOptions, getStatusLabel, getStatusType, formatDate } from '@/types';

const router = useRouter();

const loading = ref(false);
const tableData = ref<Declaration[]>([]);
const total = ref(0);
const showRedeclare = ref(false);
const currentRow = ref<Declaration | null>(null);

const queryForm = reactive({
  declarationNo: '',
  orderNo: '',
  status: '',
  declarationType: '',
  page: 1,
  pageSize: 20,
});

const redeclearForm = reactive({
  reasonType: 'redeclare',
  differenceNote: '',
});

async function loadData() {
  loading.value = true;
  try {
    const res: any = await declarationApi.list(queryForm);
    tableData.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryForm.declarationNo = '';
  queryForm.orderNo = '';
  queryForm.status = '';
  queryForm.declarationType = '';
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

function goDetail(row: Declaration) {
  router.push(`/declarations/${row.id}`);
}

async function submitDeclaration(row: Declaration) {
  await ElMessageBox.confirm(`确认提交申报单 ${row.declarationNo}？`, '提示', { type: 'warning' });
  try {
    await declarationApi.submit(row.id, 'admin');
    ElMessage.success('提交成功');
    loadData();
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || '提交失败');
  }
}

function openRedeclare(row: Declaration) {
  currentRow.value = row;
  redeclearForm.reasonType = 'redeclare';
  redeclearForm.differenceNote = '';
  showRedeclare.value = true;
}

async function doRedeclare() {
  if (!currentRow.value) return;
  if (!redeclearForm.differenceNote.trim()) {
    ElMessage.warning('请填写差异说明');
    return;
  }
  try {
    const res: any = await declarationApi.redeclare(currentRow.value.id, {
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

function goTrace(row: Declaration) {
  router.push({ path: '/trace', query: { declarationId: row.id } });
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
