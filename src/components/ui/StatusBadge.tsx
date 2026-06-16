import { cn } from '@/lib/utils';
import {
  ORDER_STATUS_LABEL,
  TASK_STATUS_LABEL,
  VACCINE_STATUS_LABEL,
  ROOM_STATUS_LABEL,
  BILLING_STATUS_LABEL,
  TASK_TYPE_LABEL,
  type OrderStatus,
  type TaskStatus,
  type TaskType,
  type VaccineStatus,
  type RoomStatus,
  type BillingStatus,
} from '@/types';

type StatusType = 'order' | 'task' | 'vaccine' | 'room' | 'billing' | 'task-type';

interface StatusBadgeProps {
  type: StatusType;
  value: string;
  className?: string;
}

const statusStyles: Record<StatusType, Record<string, string>> = {
  order: {
    pending: 'bg-info-100 text-info-700 border-info-200',
    'checked-in': 'bg-primary-100 text-primary-700 border-primary-200',
    'in-service': 'bg-primary-100 text-primary-700 border-primary-200',
    'ready-checkout': 'bg-warning-100 text-orange-700 border-orange-200',
    completed: 'bg-success-100 text-success-700 border-success-200',
    cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
  },
  task: {
    pending: 'bg-gray-100 text-gray-600 border-gray-200',
    'in-progress': 'bg-info-100 text-info-700 border-info-200',
    completed: 'bg-success-100 text-success-700 border-success-200',
  },
  vaccine: {
    'up-to-date': 'bg-success-100 text-success-700 border-success-200',
    'due-soon': 'bg-warning-100 text-orange-700 border-orange-200',
    expired: 'bg-danger-100 text-danger-700 border-danger-200',
  },
  room: {
    available: 'bg-success-100 text-success-700 border-success-200',
    occupied: 'bg-primary-100 text-primary-700 border-primary-200',
    cleaning: 'bg-info-100 text-info-700 border-info-200',
    maintenance: 'bg-danger-100 text-danger-700 border-danger-200',
  },
  billing: {
    pending: 'bg-gray-100 text-gray-600 border-gray-200',
    paid: 'bg-success-100 text-success-700 border-success-200',
    refunded: 'bg-info-100 text-info-700 border-info-200',
  },
  'task-type': {
    feeding: 'bg-primary-50 text-primary-600 border-primary-100',
    walking: 'bg-success-50 text-success-600 border-success-100',
    photo: 'bg-info-50 text-info-600 border-info-100',
    bath: 'bg-purple-50 text-purple-600 border-purple-100',
    pickup: 'bg-amber-50 text-amber-700 border-amber-100',
    dropoff: 'bg-amber-50 text-amber-700 border-amber-100',
    checkin: 'bg-primary-50 text-primary-600 border-primary-100',
    checkout: 'bg-success-50 text-success-600 border-success-100',
  },
};

const getLabel = (type: StatusType, value: string): string => {
  switch (type) {
    case 'order':
      return ORDER_STATUS_LABEL[value as OrderStatus] || value;
    case 'task':
      return TASK_STATUS_LABEL[value as TaskStatus] || value;
    case 'vaccine':
      return VACCINE_STATUS_LABEL[value as VaccineStatus] || value;
    case 'room':
      return ROOM_STATUS_LABEL[value as RoomStatus] || value;
    case 'billing':
      return BILLING_STATUS_LABEL[value as BillingStatus] || value;
    case 'task-type':
      return TASK_TYPE_LABEL[value as TaskType] || value;
    default:
      return value;
  }
};

export const StatusBadge = ({ type, value, className }: StatusBadgeProps) => {
  const styles = statusStyles[type]?.[value] || 'bg-gray-100 text-gray-600 border-gray-200';
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
        styles,
        className
      )}
    >
      {getLabel(type, value)}
    </span>
  );
};
