export interface Owner {
  id: string;
  name: string;
  phone: string;
  wechat?: string;
  address?: string;
  createdAt: string;
}

export type PetGender = 'male' | 'female';
export type VaccineStatus = 'up-to-date' | 'due-soon' | 'expired';

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  age: number;
  gender: PetGender;
  weight: number;
  personality: string[];
  vaccineStatus: VaccineStatus;
  dietaryRestrictions?: string;
  avatar?: string;
  createdAt: string;
}

export type RoomType = 'standard' | 'deluxe' | 'suite';
export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance';

export interface Room {
  id: string;
  roomNo: string;
  type: RoomType;
  pricePerDay: number;
  status: RoomStatus;
  cleaned: boolean;
}

export type OrderStatus =
  | 'pending'
  | 'checked-in'
  | 'in-service'
  | 'ready-checkout'
  | 'completed'
  | 'cancelled';

export interface Order {
  id: string;
  petId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  roomType: RoomType;
  needBath: boolean;
  needPickup: boolean;
  needDropoff: boolean;
  pickupAddress?: string;
  dropoffAddress?: string;
  deposit: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export type TaskType =
  | 'feeding'
  | 'walking'
  | 'photo'
  | 'bath'
  | 'pickup'
  | 'dropoff'
  | 'checkin'
  | 'checkout';

export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export interface ServiceTask {
  id: string;
  orderId: string;
  type: TaskType;
  status: TaskStatus;
  assignedTo?: string;
  scheduledAt: string;
  completedAt?: string;
  notes?: string;
  photoUrl?: string;
  abnormalNote?: string;
}

export type PaymentMethod = 'cash' | 'wechat' | 'alipay' | 'card';
export type BillingStatus = 'pending' | 'paid' | 'refunded';

export interface Billing {
  id: string;
  orderId: string;
  roomFee: number;
  bathFee: number;
  pickupFee: number;
  dropoffFee: number;
  deposit: number;
  totalAmount: number;
  paymentMethod?: PaymentMethod;
  status: BillingStatus;
  invoiceInfo?: {
    title: string;
    taxNo: string;
    email: string;
  };
  createdAt: string;
  paidAt?: string;
}

export type MessageDirection = 'to-owner' | 'from-owner' | 'system';

export interface Message {
  id: string;
  orderId: string;
  direction: MessageDirection;
  content: string;
  createdAt: string;
}

export interface Photo {
  id: string;
  orderId: string;
  url: string;
  caption?: string;
  createdAt: string;
}

export const ROOM_TYPE_LABEL: Record<RoomType, string> = {
  standard: '标准间',
  deluxe: '豪华间',
  suite: '豪华套房',
};

export const ROOM_TYPE_PRICE: Record<RoomType, number> = {
  standard: 128,
  deluxe: 198,
  suite: 298,
};

export const ROOM_STATUS_LABEL: Record<RoomStatus, string> = {
  available: '空闲',
  occupied: '占用中',
  cleaning: '清洁中',
  maintenance: '维护中',
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: '待入住',
  'checked-in': '已入住',
  'in-service': '服务中',
  'ready-checkout': '待离店',
  completed: '已完成',
  cancelled: '已取消',
};

export const TASK_TYPE_LABEL: Record<TaskType, string> = {
  feeding: '喂食',
  walking: '遛弯',
  photo: '拍照',
  bath: '洗护',
  pickup: '接宠',
  dropoff: '送宠',
  checkin: '入住',
  checkout: '离店',
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  pending: '待处理',
  'in-progress': '进行中',
  completed: '已完成',
};

export const VACCINE_STATUS_LABEL: Record<VaccineStatus, string> = {
  'up-to-date': '已接种',
  'due-soon': '即将到期',
  expired: '已过期',
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cash: '现金',
  wechat: '微信支付',
  alipay: '支付宝',
  card: '银行卡',
};

export const BILLING_STATUS_LABEL: Record<BillingStatus, string> = {
  pending: '待支付',
  paid: '已支付',
  refunded: '已退款',
};
