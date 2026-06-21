<template>
  <el-container class="app-container">
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <el-icon size="28"><DocumentChecked /></el-icon>
        <span>报关异常处理</span>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        class="menu"
        background-color="#1f2d3d"
        text-color="#bfcbd9"
        active-text-color="#ffd04b"
      >
        <el-menu-item index="/orders">
          <el-icon><Shop /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
        <el-menu-item index="/classifications">
          <el-icon><Goods /></el-icon>
          <span>商品归类</span>
        </el-menu-item>
        <el-menu-item index="/declarations">
          <el-icon><Tickets /></el-icon>
          <span>申报单管理</span>
        </el-menu-item>
        <el-menu-item index="/receipts">
          <el-icon><Reading /></el-icon>
          <span>海关回执</span>
        </el-menu-item>
        <el-menu-item index="/trace">
          <el-icon><Connection /></el-icon>
          <span>链路追溯</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span class="title">跨境电商报关异常处理系统</span>
        <div class="user-info">
          <el-icon><User /></el-icon>
          <span>关务管理员</span>
        </div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
</script>

<style scoped>
.app-container {
  height: 100vh;
}
.sidebar {
  background-color: #1f2d3d;
  color: #fff;
}
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px;
  font-size: 16px;
  font-weight: bold;
  color: #ffd04b;
  border-bottom: 1px solid #334455;
}
.menu {
  border: none;
}
.header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}
.main {
  background-color: #f5f7fa;
  padding: 20px;
}
</style>
