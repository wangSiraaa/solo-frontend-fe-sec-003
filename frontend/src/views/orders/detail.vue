<template>
  <div v-if="order">
    <div class="page-card">
      <div class="page-header">
        <span class="page-title">订单详情 - {{ order.orderNo }}</span>
        <div>
          <el-button @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>返回
          </el-button>
          <el-button type="success" @click="generateDeclaration" :disabled="order.hasRestrictedItems">
            <el-icon><DocumentAdd /></el-icon>生成申报单
          </el-button>
          <el-button type="primary" @click="goTrace">
            <el-icon><Connection /></el-icon>链路追溯
          </el-button>
        </div>
      </div>

      <el-descriptions :column="3" border>
        <el-descriptions-item label="订单号">{{ order.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="平台">{{ order.platform }}</el-descriptions-item>
        <el-descriptions-item label="店铺">{{ order.shopName }}</el-descriptions-item>
        <el-descriptions-item label="订单总金额">
          {{ order.currency }} {{ order.totalAmount?.toFixed(2) }}
        </el-descriptions-item>
        <el-descriptions-item label="币种">{{ order.currency }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ formatDate(order.orderDate) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(OrderStatusOptions, order.status) as any">
            {{ getStatusLabel(OrderStatusOptions, order.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="是否含禁限类">
          <el-tag :type="order.hasRestrictedItems ? 'danger' : 'success'">
            {{ order.hasRestrictedItems ? '是' : '否' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="导入时间">{{ formatDate(order.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ order.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="page-card">
      <div class="page-title" style="margin-bottom: 16px">收件人信息</div>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="收件人">{{ order.receiver?.name }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ order.receiver?.phone }}</el-descriptions-item>
        <el-descriptions-item label="国家">{{ order.receiver?.country }}</el-descriptions-item>
        <el-descriptions-item label="省份">{{ order.receiver?.province || '-' }}</el-descriptions-item>
        <el-descriptions-item label="城市">{{ order.receiver?.city || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮编">{{ order.receiver?.zipCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="详细地址" :span="3">{{ order.receiver?.address }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <div class="page-card">
      <div class="page-title" style="margin-bottom: 16px">商品明细</div>
      <el-table :data="order.items" border stripe>
        <el-table-column prop="sku" label="SKU" width="140" />
        <el-table-column prop="name" label="商品名称" min-width="180" />
        <el-table-column prop="nameEn" label="英文名" min-width="160" />
        <el-table-column label="归类信息" width="180">
          <template #default="{ row }">
            <div v-if="classificationMap.get(row.sku)">
              <div>{{ classificationMap.get(row.sku)?.hsCode }}</div>
              <el-tag v-if="classificationMap.get(row.sku)?.isRestricted" type="danger" size="small">
                禁限类
              </el-tag>
            </div>
            <el-tag v-else type="warning" size="small">未归类</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column label="单价" width="120">
          <template #default="{ row }">
            {{ row.currency }} {{ row.unitPrice?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="小计" width="120">
          <template #default="{ row }">
            {{ row.currency }} {{ (row.quantity * row.unitPrice)?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="model" label="型号" width="120" />
        <el-table-column prop="specification" label="规格" width="120" />
        <el-table-column prop="material" label="材质" width="100" />
        <el-table-column prop="usage" label="用途" width="100" />
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft, DocumentAdd, Connection } from '@element-plus/icons-vue';
import { orderApi, declarationApi, classificationApi } from '@/api';
import type { Order } from '@/api/order';
import type { ProductClassification } from '@/api/classification';
import { OrderStatusOptions, getStatusLabel, getStatusType, formatDate } from '@/types';

const route = useRoute();
const router = useRouter();

const order = ref<Order | null>(null);
const classificationMap = ref<Map<string, ProductClassification>>(new Map());

async function loadData() {
  const id = route.params.id as string;
  order.value = await orderApi.detail(id);
  const skus = (order.value?.items || []).map((it) => it.sku);
  if (skus.length) {
    const results = await classificationApi.checkRestricted(skus);
    for (const r of results) {
      const c = await classificationApi.bySku(r.sku).catch(() => null);
      if (c) classificationMap.value.set(r.sku, c);
    }
  }
}

async function generateDeclaration() {
  if (!order.value) return;
  try {
    const orderId = order.value._id || order.value.id;
    const res: any = await declarationApi.generateFromOrder({
      orderId: orderId as string,
      createdBy: 'admin',
    });
    ElMessage.success(`申报单 ${res.declarationNo} 生成成功`);
    router.push(`/declarations/${res.id}`);
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || e.message || '生成失败');
  }
}

function goTrace() {
  const orderId = order.value?._id || order.value?.id;
  router.push({ path: '/trace', query: { orderId: orderId as string } });
}

onMounted(loadData);
</script>
