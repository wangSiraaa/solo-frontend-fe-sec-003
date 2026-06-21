# 跨境电商报关异常处理系统

将订单、商品归类、申报单和海关回执串成一条可回溯链路的全栈应用。

## 功能特性

### 🎯 核心业务流程

1. **订单管理** - 运营导入订单
   - Excel 批量导入订单
   - 订单列表查询、详情查看
   - 订单状态管理
   - 自动检测含禁限类商品的订单

2. **商品归类** - 关务人员维护
   - HS 编码维护（格式验证）
   - 申报要素配置（必填项校验）
   - 禁限类商品标记
   - 许可证需求管理
   - 版本控制（草稿→确认→作废）

3. **申报单管理**
   - 根据订单自动生成申报单草稿
   - 禁限类商品拦截（无法生成/提交）
   - 申报单提交海关
   - **海关退单自动锁定原版本**
   - **重新申报必须填写差异说明**
   - 完整的版本差异记录

4. **海关回执** - 客服查看退单原因
   - 回执录入（自动同步申报单状态）
   - 退单原因明细展示
   - 错误码、字段、处理建议完整记录

5. **全链路追溯**
   - 订单号 / 申报单号 / 回执号 任意入口追溯
   - 时间线展示完整业务流程
   - 版本差异对比（表头、商品新增/删除/修改）
   - 统计面板

## 技术架构

### 后端 (NestJS)
```
backend/
├── src/
│   ├── main.ts                 # 应用入口
│   ├── app.module.ts           # 根模块
│   └── modules/
│       ├── order/              # 订单模块 (MongoDB)
│       │   ├── schemas/        # Mongoose Schema
│       │   ├── dto/            # 数据传输对象
│       │   ├── order.service.ts
│       │   ├── order.controller.ts
│       │   └── order.module.ts
│       ├── classification/     # 商品归类模块 (PostgreSQL)
│       ├── declaration/        # 申报单模块 (PostgreSQL)
│       │   └── entities/       # TypeORM 实体
│       │       ├── declaration.entity.ts
│       │       ├── declaration-item.entity.ts
│       │       └── declaration-version-diff.entity.ts
│       ├── receipt/            # 海关回执模块 (MongoDB)
│       └── trace/              # 链路追溯模块
```

**数据库设计：**
- **MongoDB**: 存储原始订单、海关回执（非结构化、高频写入）
- **PostgreSQL**: 存储申报单、商品归类、版本差异（需要事务和关联查询）

### 前端 (Vue 3 + TypeScript + Element Plus)
```
frontend/
├── src/
│   ├── main.ts
│   ├── App.vue
│   ├── router/
│   ├── api/                    # API 接口层
│   ├── types/                  # 公共类型
│   ├── utils/
│   ├── styles/
│   └── views/
│       ├── orders/             # 订单管理
│       ├── classifications/    # 商品归类
│       ├── declarations/       # 申报单管理
│       ├── receipts/           # 海关回执
│       └── trace/              # 链路追溯
```

## 快速启动

### 前置要求
- Node.js >= 18
- MongoDB >= 5.0
- PostgreSQL >= 14

### 1. 启动数据库
```bash
# MongoDB
docker run -d --name mongodb -p 27017:27017 mongo:5

# PostgreSQL
docker run -d --name postgres -p 5432:5432 \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=customs_declaration \
  postgres:14
```

### 2. 启动后端
```bash
cd backend
npm install
npm run start:dev
```
后端启动后：
- API 服务: http://localhost:3000
- Swagger 文档: http://localhost:3000/api

### 3. 启动前端
```bash
cd frontend
npm install
npm run dev
```
前端启动后访问: http://localhost:5173

## 核心 API

### 订单
| Method | Path | 说明 |
|--------|------|------|
| GET | /api/orders | 订单列表 |
| POST | /api/orders | 创建订单 |
| POST | /api/orders/import | Excel 导入 |
| GET | /api/orders/:id | 订单详情 |

### 商品归类
| Method | Path | 说明 |
|--------|------|------|
| GET | /api/classifications | 归类列表 |
| POST | /api/classifications | 创建归类 |
| PUT | /api/classifications/:id/confirm | 确认生效 |
| POST | /api/classifications/check-restricted | 批量检查禁限类 |

### 申报单
| Method | Path | 说明 |
|--------|------|------|
| POST | /api/declarations/generate-from-order | 根据订单生成 |
| PUT | /api/declarations/:id/submit | 提交海关 |
| PUT | /api/declarations/:id/return | 标记退单并锁定 |
| POST | /api/declarations/:id/redeclare | 重新申报(必填差异说明) |
| GET | /api/declarations/:id/version-history | 版本历史 |

### 海关回执
| Method | Path | 说明 |
|--------|------|------|
| POST | /api/receipts | 录入回执(自动同步状态) |
| GET | /api/receipts/declaration/:id/return-reasons | 查询退单原因 |

### 链路追溯
| Method | Path | 说明 |
|--------|------|------|
| GET | /api/trace/order/:id | 根据订单追溯 |
| GET | /api/trace/declaration/:id | 根据申报单追溯 |
| GET | /api/trace/receipt/:id | 根据回执追溯 |

## 业务规则

1. **禁限类商品规则**
   - 商品归类标记为禁限类后，订单自动标记
   - 含禁限类商品的订单无法生成申报单
   - 申报单明细中禁限类商品标记红色异常

2. **退单锁定规则**
   - 海关回执状态为 `returned` 时，自动将申报单设为 `locked`
   - 锁定状态不可修改、不可再次提交
   - 只能通过「重新申报」创建新版本

3. **差异留存规则**
   - 重新申报必须填写：差异原因类型 + 差异说明
   - 系统自动对比新旧版本差异（表头字段、商品新增/删除/修改）
   - 所有版本差异永久留存，支持完整审计追踪

## License
MIT
