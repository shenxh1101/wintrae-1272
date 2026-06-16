## 1. 架构设计

```mermaid
graph TB
    A["用户浏览器"] --> B["React 前端 SPA"]
    B --> C["状态管理层 Zustand"]
    C --> D["Mock 数据服务层"]
    D --> E["本地数据持久化 localStorage"]
    B --> F["UI 组件库 TailwindCSS + HeadlessUI"]
    B --> G["图标库 Lucide React"]
    B --> H["路由管理 React Router"]
```

## 2. 技术选型说明

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5（极速冷启动与热更新）
- **样式方案**：TailwindCSS@3 + CSS 变量主题系统
- **路由管理**：React Router@6（嵌套路由 + 懒加载）
- **状态管理**：Zustand@4（轻量级 store，替代 Redux）
- **UI 组件**：HeadlessUI（无样式可访问组件）+ 自定义组件
- **图标方案**：Lucide React（高质量线性图标）
- **表单处理**：React Hook Form + Zod 校验
- **拖拽交互**：@dnd-kit/core（看板拖拽）
- **后端方案**：无后端，使用 Mock 数据 + localStorage 持久化

## 3. 路由定义

| 路由路径 | 页面组件 | 页面说明 |
|----------|----------|----------|
| `/` | Dashboard | 今日看板 - 任务概览与房间状态 |
| `/orders` | OrderList | 寄养订单列表 |
| `/orders/new` | OrderForm | 新建寄养订单 |
| `/orders/:id` | OrderDetail | 订单详情抽屉 |
| `/pets` | PetList | 宠物档案列表 |
| `/pets/new` | PetForm | 新建宠物档案 |
| `/pets/:id` | PetDetail | 宠物档案详情 |
| `/tasks` | TaskBoard | 服务任务看板 |
| `/billing` | BillingCenter | 结算中心 |
| `/billing/:id` | BillingDetail | 结算详情页 |

## 4. 核心数据模型

### 4.1 实体关系图

```mermaid
erDiagram
    OWNER ||--o{ PET : "拥有"
    PET ||--o{ ORDER : "关联"
    ORDER ||--o{ SERVICE_TASK : "包含"
    ORDER ||--o{ ROOM : "使用"
    ORDER ||--|| BILLING : "产生"
    ORDER ||--o{ MESSAGE : "记录"
    ORDER ||--o{ PHOTO : "上传"

    OWNER {
        string id PK
        string name
        string phone
        string wechat
        string address
        datetime createdAt
    }

    PET {
        string id PK
        string ownerId FK
        string name
        string breed
        int age
        string gender
        float weight
        string personality
        string vaccineStatus
        string dietaryRestrictions
        string avatar
        datetime createdAt
    }

    ORDER {
        string id PK
        string petId FK
        string roomId FK
        datetime checkIn
        datetime checkOut
        string roomType
        boolean needBath
        boolean needPickup
        boolean needDropoff
        float deposit
        string status
        string notes
        datetime createdAt
    }

    ROOM {
        string id PK
        string roomNo
        string type
        float pricePerDay
        string status
        boolean cleaned
    }

    SERVICE_TASK {
        string id PK
        string orderId FK
        string type
        string status
        string assignedTo
        datetime scheduledAt
        datetime completedAt
        string notes
    }

    BILLING {
        string id PK
        string orderId FK
        float roomFee
        float serviceFee
        float deposit
        float totalAmount
        string paymentMethod
        string status
        datetime createdAt
    }

    MESSAGE {
        string id PK
        string orderId FK
        string direction
        string content
        datetime createdAt
    }

    PHOTO {
        string id PK
        string orderId FK
        string url
        string caption
        datetime createdAt
    }
```

### 4.2 数据类型定义（TypeScript）

```typescript
// 主人信息
interface Owner {
  id: string;
  name: string;
  phone: string;
  wechat?: string;
  address?: string;
  createdAt: Date;
}

// 宠物信息
interface Pet {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  age: number;
  gender: 'male' | 'female';
  weight: number;
  personality: string[];
  vaccineStatus: 'up-to-date' | 'due-soon' | 'expired';
  dietaryRestrictions?: string;
  avatar?: string;
  createdAt: Date;
}

// 房间
interface Room {
  id: string;
  roomNo: string;
  type: 'standard' | 'deluxe' | 'suite';
  pricePerDay: number;
  status: 'available' | 'occupied' | 'cleaning' | 'maintenance';
  cleaned: boolean;
}

// 寄养订单
interface Order {
  id: string;
  petId: string;
  roomId: string;
  checkIn: Date;
  checkOut: Date;
  roomType: Room['type'];
  needBath: boolean;
  needPickup: boolean;
  needDropoff: boolean;
  pickupAddress?: string;
  dropoffAddress?: string;
  deposit: number;
  status: 'pending' | 'checked-in' | 'in-service' | 'ready-checkout' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
}

// 服务任务
type TaskType = 'feeding' | 'walking' | 'photo' | 'bath' | 'pickup' | 'dropoff' | 'checkin' | 'checkout';
type TaskStatus = 'pending' | 'in-progress' | 'completed';

interface ServiceTask {
  id: string;
  orderId: string;
  type: TaskType;
  status: TaskStatus;
  assignedTo?: string;
  scheduledAt: Date;
  completedAt?: Date;
  notes?: string;
  photoUrl?: string;
}

// 结算
interface Billing {
  id: string;
  orderId: string;
  roomFee: number;
  bathFee: number;
  pickupFee: number;
  dropoffFee: number;
  deposit: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'wechat' | 'alipay' | 'card';
  status: 'pending' | 'paid' | 'refunded';
  invoiceInfo?: {
    title: string;
    taxNo: string;
    email: string;
  };
  createdAt: Date;
  paidAt?: Date;
}

// 主人消息
interface Message {
  id: string;
  orderId: string;
  direction: 'to-owner' | 'from-owner' | 'system';
  content: string;
  createdAt: Date;
}

// 照片记录
interface Photo {
  id: string;
  orderId: string;
  url: string;
  caption?: string;
  createdAt: Date;
}
```

## 5. 前端目录结构

```
src/
├── components/           # 公共组件
│   ├── layout/          # 布局组件（Sidebar、Header、Layout）
│   ├── ui/              # 基础 UI 组件（Button、Modal、Table、Card）
│   └── shared/          # 业务共享组件（PetCard、TaskCard、StatusBadge）
├── pages/               # 页面级组件
│   ├── Dashboard/
│   ├── Orders/
│   ├── Pets/
│   ├── Tasks/
│   └── Billing/
├── store/               # Zustand store
│   ├── usePetStore.ts
│   ├── useOrderStore.ts
│   ├── useTaskStore.ts
│   ├── useRoomStore.ts
│   └── useBillingStore.ts
├── types/               # TypeScript 类型定义
│   └── index.ts
├── data/                # Mock 数据
│   └── mockData.ts
├── utils/               # 工具函数
│   ├── date.ts
│   ├── format.ts
│   └── id.ts
├── hooks/               # 自定义 Hooks
│   └── useModal.ts
├── App.tsx
├── main.tsx
└── index.css
```
