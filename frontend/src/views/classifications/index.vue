<template>
  <div>
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">商品归类管理</span>
      </div>

      <div class="filter-bar">
        <el-form :inline="true" :model="queryForm">
          <el-form-item label="商品SKU">
            <el-input v-model="queryForm.productSku" placeholder="请输入SKU" clearable />
          </el-form-item>
          <el-form-item label="商品名称">
            <el-input v-model="queryForm.productName" placeholder="请输入名称" clearable />
          </el-form-item>
          <el-form-item label="HS编码">
            <el-input v-model="queryForm.hsCode" placeholder="请输入HS编码" clearable />
          </el-form-item>
          <el-form-item label="禁限类">
            <el-select v-model="queryForm.isRestricted" placeholder="请选择" clearable>
              <el-option label="是" :value="true" />
              <el-option label="否" :value="false" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryForm.status" placeholder="请选择" clearable>
              <el-option
                v-for="opt in ClassificationStatusOptions"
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

      <div class="toolbar">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>新增归类
        </el-button>
        <el-button @click="loadData">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
      </div>

      <el-table :data="tableData" v-loading="loading" border stripe>
        <el-table-column prop="productSku" label="商品SKU" width="140" />
        <el-table-column prop="productName" label="商品名称" min-width="160" />
        <el-table-column prop="hsCode" label="HS编码" width="130" />
        <el-table-column prop="hsCodeDescription" label="HS描述" min-width="160" />
        <el-table-column label="单位" width="100">
          <template #default="{ row }">
            {{ row.unit1 }}<span v-if="row.unit2">/{{ row.unit2 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="taxRate" label="税率" width="80">
          <template #default="{ row }">{{ row.taxRate ? row.taxRate + '%' : '-' }}</template>
        </el-table-column>
        <el-table-column label="禁限类" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isRestricted ? 'danger' : 'success'">
              {{ row.isRestricted ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="许可证" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.requiresLicense" type="warning">{{ row.licenseType || '需许可证' }}</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="申报要素" width="120">
          <template #default="{ row }">
            {{ row.declarationElements?.length || 0 }}项
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(ClassificationStatusOptions, row.status) as any">
              {{ getStatusLabel(ClassificationStatusOptions, row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="70" />
        <el-table-column label="更新时间" width="160">
          <template #default="{ row }">{{ formatDate(row.updatedAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <div class="table-actions">
              <el-button type="primary" link @click="openEditDialog(row)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button
                type="success"
                link
                @click="confirmClassification(row)"
                :disabled="row.status === 'confirmed'"
              >
                <el-icon><Check /></el-icon>确认
              </el-button>
              <el-button type="warning" link @click="obsoleteClassification(row)" :disabled="row.status === 'obsolete'">
                <el-icon><Close /></el-icon>作废
              </el-button>
              <el-button type="danger" link @click="deleteClassification(row)">
                <el-icon><Delete /></el-icon>删除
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

    <el-dialog v-model="showDialog" :title="editMode ? '编辑归类' : '新增归类'" width="800px" destroy-on-close>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="商品SKU" prop="productSku">
              <el-input v-model="form.productSku" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称" prop="productName">
              <el-input v-model="form.productName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="英文名">
              <el-input v-model="form.productNameEn" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="HS编码" prop="hsCode">
              <el-input v-model="form.hsCode" @blur="validateHsCode" />
              <div v-if="hsCodeError" style="color: #f56c6c; font-size: 12px">{{ hsCodeError }}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="HS描述">
              <el-input v-model="form.hsCodeDescription" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="第一计量单位">
              <el-input v-model="form.unit1" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="第二计量单位">
              <el-input v-model="form.unit2" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="税率(%)">
              <el-input-number v-model="form.taxRate" :precision="2" :min="0" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="是否禁限类">
              <el-switch v-model="form.isRestricted" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="禁限类型">
              <el-input v-model="form.restrictedType" :disabled="!form.isRestricted" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="是否需许可证">
              <el-switch v-model="form.requiresLicense" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.isRestricted">
            <el-form-item label="禁限原因">
              <el-input v-model="form.restrictedReason" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.requiresLicense">
            <el-form-item label="许可证类型">
              <el-input v-model="form.licenseType" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="品牌">
              <el-input v-model="form.brand" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="型号">
              <el-input v-model="form.model" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="规格">
              <el-input v-model="form.specification" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="材质">
              <el-input v-model="form.material" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="用途">
              <el-input v-model="form.usage" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="原产国">
              <el-input v-model="form.originCountry" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider>申报要素</el-divider>
        <div style="margin-bottom: 10px">
          <el-button size="small" type="primary" @click="addElement">
            <el-icon><Plus /></el-icon>添加要素
          </el-button>
        </div>
        <el-table :data="form.declarationElements" border size="small">
          <el-table-column label="要素编码" width="160">
            <template #default="{ row, $index }">
              <el-input v-model="row.key" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="要素名称">
            <template #default="{ row, $index }">
              <el-input v-model="row.name" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="要素值">
            <template #default="{ row, $index }">
              <el-input v-model="row.value" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="必填" width="80">
            <template #default="{ row }">
              <el-switch v-model="row.required" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="removeElement($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-form-item label="备注" style="margin-top: 16px">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="saveForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Check,
  Close,
  Delete,
} from '@element-plus/icons-vue';
import { classificationApi } from '@/api';
import type { ProductClassification, DeclarationElement } from '@/api/classification';
import { ClassificationStatusOptions, getStatusLabel, getStatusType, formatDate } from '@/types';

const loading = ref(false);
const tableData = ref<ProductClassification[]>([]);
const total = ref(0);
const showDialog = ref(false);
const editMode = ref(false);
const editId = ref<string | null>(null);
const formRef = ref<FormInstance>();
const hsCodeError = ref('');

const queryForm = reactive({
  productSku: '',
  productName: '',
  hsCode: '',
  isRestricted: undefined as boolean | undefined,
  status: '',
  page: 1,
  pageSize: 20,
});

const emptyForm = () => ({
  productSku: '',
  productName: '',
  productNameEn: '',
  hsCode: '',
  hsCodeDescription: '',
  unit1: '',
  unit2: '',
  taxRate: 0,
  isRestricted: false,
  restrictedReason: '',
  restrictedType: '',
  requiresLicense: false,
  licenseType: '',
  brand: '',
  model: '',
  specification: '',
  material: '',
  usage: '',
  originCountry: '',
  remark: '',
  declarationElements: [] as DeclarationElement[],
});

const form = reactive<any>(emptyForm());

const rules: FormRules = {
  productSku: [{ required: true, message: '请输入商品SKU', trigger: 'blur' }],
  productName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  hsCode: [{ required: true, message: '请输入HS编码', trigger: 'blur' }],
};

async function loadData() {
  loading.value = true;
  try {
    const res: any = await classificationApi.list(queryForm);
    tableData.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryForm.productSku = '';
  queryForm.productName = '';
  queryForm.hsCode = '';
  queryForm.isRestricted = undefined;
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

function openCreateDialog() {
  editMode.value = false;
  editId.value = null;
  Object.assign(form, emptyForm());
  form.declarationElements = [];
  hsCodeError.value = '';
  showDialog.value = true;
}

function openEditDialog(row: ProductClassification) {
  editMode.value = true;
  editId.value = row.id;
  Object.assign(form, {
    ...row,
    declarationElements: [...(row.declarationElements || [])],
  });
  hsCodeError.value = '';
  showDialog.value = true;
}

async function validateHsCode() {
  if (!form.hsCode) return;
  const res = await classificationApi.validateHsCode(form.hsCode);
  hsCodeError.value = res.valid ? '' : res.message || 'HS编码格式不正确';
}

function addElement() {
  form.declarationElements.push({ key: '', name: '', value: '', required: false });
}

function removeElement(idx: number) {
  form.declarationElements.splice(idx, 1);
}

async function saveForm() {
  if (!formRef.value) return;
  await formRef.value.validate();
  if (hsCodeError.value) {
    ElMessage.error('请修正HS编码');
    return;
  }
  if (form.declarationElements.length === 0) {
    ElMessage.warning('请至少添加一项申报要素');
    return;
  }

  if (editMode.value && editId.value) {
    await classificationApi.update(editId.value, form);
    ElMessage.success('更新成功');
  } else {
    await classificationApi.create(form);
    ElMessage.success('创建成功');
  }
  showDialog.value = false;
  loadData();
}

async function confirmClassification(row: ProductClassification) {
  await ElMessageBox.confirm(`确认将 ${row.productSku} 的归类设为已生效？`, '提示', { type: 'warning' });
  await classificationApi.confirm(row.id, 'admin');
  ElMessage.success('已确认生效');
  loadData();
}

async function obsoleteClassification(row: ProductClassification) {
  await ElMessageBox.confirm(`确认作废 ${row.productSku} 的归类？`, '提示', { type: 'warning' });
  await classificationApi.obsolete(row.id);
  ElMessage.success('已作废');
  loadData();
}

async function deleteClassification(row: ProductClassification) {
  await ElMessageBox.confirm(`确认删除 ${row.productSku} 的归类？`, '提示', { type: 'warning' });
  await classificationApi.remove(row.id);
  ElMessage.success('已删除');
  loadData();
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
