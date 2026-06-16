import { useState, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  CalendarDays,
  Filter,
  ChevronDown,
  ListTodo,
  PlayCircle,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  TASK_TYPE_LABEL,
  TASK_STATUS_LABEL,
  type ServiceTask,
  type TaskStatus,
  type TaskType,
} from '@/types';
import { formatTime, formatDate, cn } from '@/utils';

const columns: { status: TaskStatus; title: string; color: string; icon: any }[] = [
  {
    status: 'pending',
    title: '待处理',
    color: 'from-gray-100 to-gray-50 border-gray-200',
    icon: Clock,
  },
  {
    status: 'in-progress',
    title: '进行中',
    color: 'from-info-50 to-blue-50 border-info-200',
    icon: PlayCircle,
  },
  {
    status: 'completed',
    title: '已完成',
    color: 'from-success-50 to-emerald-50 border-success-200',
    icon: CheckCircle2,
  },
];

const typeFilters: { value: TaskType | 'all'; label: string }[] = [
  { value: 'all', label: '全部类型' },
  { value: 'feeding', label: '喂食' },
  { value: 'walking', label: '遛弯' },
  { value: 'photo', label: '拍照' },
  { value: 'bath', label: '洗护' },
  { value: 'pickup', label: '接宠' },
  { value: 'dropoff', label: '送宠' },
  { value: 'checkin', label: '入住' },
  { value: 'checkout', label: '离店' },
];

export const TaskBoard = () => {
  const {
    tasks,
    getPetById,
    getOrderById,
    getRoomById,
    updateTaskStatus,
  } = useAppStore();

  const [typeFilter, setTypeFilter] = useState<TaskType | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<string>('today');
  const [draggedTask, setDraggedTask] = useState<ServiceTask | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
  const [selectedTask, setSelectedTask] = useState<ServiceTask | null>(null);

  const filteredTasks = useMemo(() => {
    const today = new Date().toDateString();
    return tasks.filter((task) => {
      if (typeFilter !== 'all' && task.type !== typeFilter) return false;
      const taskDate = new Date(task.scheduledAt).toDateString();
      if (dateFilter === 'today') {
        return taskDate === today;
      } else if (dateFilter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(task.scheduledAt) >= weekAgo;
      }
      return true;
    });
  }, [tasks, typeFilter, dateFilter]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, ServiceTask[]> = {
      pending: [],
      'in-progress': [],
      completed: [],
    };
    filteredTasks.forEach((task) => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    });
    // Sort by scheduled time
    Object.keys(grouped).forEach((key) => {
      grouped[key as TaskStatus].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      );
    });
    return grouped;
  }, [filteredTasks]);

  const handleDragStart = (task: ServiceTask) => setDraggedTask(task);
  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverColumn(null);
  };
  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(status);
  };
  const handleDrop = (status: TaskStatus) => {
    if (draggedTask && draggedTask.status !== status) {
      updateTaskStatus(draggedTask.id, status);
    }
    handleDragEnd();
  };

  const renderTaskCard = (task: ServiceTask, idx: number) => {
    const order = getOrderById(task.orderId);
    const pet = order ? getPetById(order.petId) : undefined;
    const room = order ? getRoomById(order.roomId) : undefined;

    const typeColors: Record<TaskType, string> = {
      feeding: 'border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50',
      walking: 'border-success-300 bg-gradient-to-br from-success-50 to-emerald-50',
      photo: 'border-info-300 bg-gradient-to-br from-info-50 to-blue-50',
      bath: 'border-purple-300 bg-gradient-to-br from-purple-50 to-pink-50',
      pickup: 'border-orange-300 bg-gradient-to-br from-orange-50 to-amber-50',
      dropoff: 'border-teal-300 bg-gradient-to-br from-teal-50 to-cyan-50',
      checkin: 'border-primary-300 bg-gradient-to-br from-primary-50 to-orange-50',
      checkout: 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-green-50',
    };

    return (
      <div
        key={task.id}
        draggable
        onDragStart={() => handleDragStart(task)}
        onDragEnd={handleDragEnd}
        onClick={() => setSelectedTask(task)}
        className={cn(
          'group p-4 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all duration-200',
          'hover:shadow-card-hover hover:-translate-y-0.5',
          typeColors[task.type],
          draggedTask?.id === task.id && 'opacity-50 scale-95'
        )}
        style={{ animationDelay: `${idx * 30}ms` }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <StatusBadge type="task-type" value={task.type} />
            {task.abnormalNote && (
              <span className="w-5 h-5 rounded-full bg-danger-500 text-white flex items-center justify-center">
                <AlertCircle className="w-3 h-3" />
              </span>
            )}
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="w-7 h-7 rounded-lg hover:bg-white/60 flex items-center justify-center text-gray-400 hover:text-secondary-500">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mb-3">
          {pet?.avatar ? (
            <img
              src={pet.avatar}
              alt={pet.name}
              className="w-9 h-9 rounded-xl object-cover border-2 border-white shadow-sm"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-white/80 flex items-center justify-center text-sm font-bold text-primary-600">
              {pet?.name[0] || '?'}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-secondary-500 truncate">{pet?.name}</p>
            <p className="text-xs text-gray-500 truncate">
              {pet?.breed} · 房间{room?.roomNo}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs mb-2">
          <div className="flex items-center gap-1 text-gray-500">
            <CalendarDays className="w-3 h-3" />
            <span>{formatDate(task.scheduledAt)}</span>
          </div>
          <div className="flex items-center gap-1 text-primary-600 font-medium">
            <Clock className="w-3 h-3" />
            <span>{formatTime(task.scheduledAt)}</span>
          </div>
        </div>

        {task.assignedTo && (
          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-black/5">
            <User className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500">{task.assignedTo}</span>
          </div>
        )}

        {task.completedAt && (
          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-black/5">
            <CheckCircle2 className="w-3 h-3 text-success-500" />
            <span className="text-xs text-success-600">
              {formatTime(task.completedAt)} 完成
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 p-1 rounded-xl bg-gray-100">
                {typeFilters.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setTypeFilter(f.value)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                      typeFilter === f.value
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-gray-500 hover:text-secondary-500'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="relative">
                <button className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-gray-200 hover:border-primary-300 transition-colors text-sm">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <span className="text-secondary-500">
                    {dateFilter === 'today' ? '今日任务' : dateFilter === 'week' ? '本周任务' : '全部任务'}
                  </span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                >
                  <option value="today">今日任务</option>
                  <option value="week">本周任务</option>
                  <option value="all">全部任务</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 text-gray-500">
                <ListTodo className="w-4 h-4" />
                共 <span className="font-bold text-secondary-500">{filteredTasks.length}</span> 个任务
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-3 gap-5">
        {columns.map((col) => {
          const Icon = col.icon;
          const tasks = tasksByStatus[col.status] || [];
          return (
            <div
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDrop={() => handleDrop(col.status)}
              className={cn(
                'rounded-2xl border-2 p-4 min-h-[500px] transition-all duration-200',
                'bg-gradient-to-b',
                col.color,
                dragOverColumn === col.status && 'ring-4 ring-primary-200 scale-[1.01]'
              )}
            >
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    col.status === 'pending' && 'bg-gray-200 text-gray-600',
                    col.status === 'in-progress' && 'bg-info-200 text-info-700',
                    col.status === 'completed' && 'bg-success-200 text-success-700'
                  )}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-secondary-500">{col.title}</h3>
                </div>
                <span className={cn(
                  'px-2.5 py-0.5 rounded-full text-sm font-bold',
                  col.status === 'pending' && 'bg-gray-200 text-gray-700',
                  col.status === 'in-progress' && 'bg-info-200 text-info-800',
                  col.status === 'completed' && 'bg-success-200 text-success-800'
                )}>
                  {tasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {tasks.length > 0 ? (
                  tasks.map(renderTaskCard)
                ) : (
                  <div className="py-16 flex flex-col items-center justify-center text-gray-400">
                    <div className="w-16 h-16 rounded-2xl bg-white/60 flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-8 h-8 opacity-30" />
                    </div>
                    <p className="text-sm">暂无{TASK_STATUS_LABEL[col.status]}任务</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectedTask && (() => {
        const order = getOrderById(selectedTask.orderId);
        const pet = order ? getPetById(order.petId) : undefined;
        const room = order ? getRoomById(order.roomId) : undefined;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setSelectedTask(null)}
            ></div>
            <div className="relative bg-white rounded-3xl shadow-popover w-full max-w-lg animate-scale-in overflow-hidden">
              <div className="px-6 py-5 bg-gradient-to-r from-primary-50 via-orange-50 to-amber-50 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge type="task-type" value={selectedTask.type} />
                      <StatusBadge type="task" value={selectedTask.status} />
                    </div>
                    <h3 className="text-xl font-bold text-secondary-500 mt-1">
                      {TASK_TYPE_LABEL[selectedTask.type]}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {formatDate(selectedTask.scheduledAt)} {formatTime(selectedTask.scheduledAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="w-9 h-9 rounded-xl hover:bg-white/60 flex items-center justify-center text-gray-400 hover:text-secondary-500 transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button className="w-9 h-9 rounded-xl hover:bg-danger-50 flex items-center justify-center text-gray-400 hover:text-danger-500 transition-colors" onClick={() => setSelectedTask(null)}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                  {pet?.avatar ? (
                    <img
                      src={pet.avatar}
                      alt={pet.name}
                      className="w-16 h-16 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center text-2xl font-bold text-primary-600">
                      {pet?.name[0]}
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-secondary-500">{pet?.name}</h4>
                    <p className="text-sm text-gray-500">{pet?.breed} · {pet?.age}岁</p>
                    <p className="text-xs text-gray-400 mt-1">房间 {room?.roomNo}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">负责人</p>
                    <p className="font-medium text-secondary-500">
                      {selectedTask.assignedTo || '未分配'}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">完成时间</p>
                    <p className="font-medium text-secondary-500">
                      {selectedTask.completedAt
                        ? formatTime(selectedTask.completedAt)
                        : '—'}
                    </p>
                  </div>
                </div>

                {selectedTask.notes && (
                  <div className="p-4 rounded-xl bg-info-50 border border-info-100">
                    <p className="text-xs text-info-600 mb-1 font-medium">任务备注</p>
                    <p className="text-sm text-secondary-500">{selectedTask.notes}</p>
                  </div>
                )}

                {selectedTask.abnormalNote && (
                  <div className="p-4 rounded-xl bg-danger-50 border border-danger-100">
                    <p className="text-xs text-danger-600 mb-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      异常记录
                    </p>
                    <p className="text-sm text-secondary-500">{selectedTask.abnormalNote}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  {selectedTask.status === 'pending' && (
                    <Button
                      variant="primary"
                      fullWidth
                      icon={<PlayCircle className="w-4 h-4" />}
                      onClick={() => {
                        updateTaskStatus(selectedTask.id, 'in-progress');
                        setSelectedTask({ ...selectedTask, status: 'in-progress' });
                      }}
                    >
                      开始执行
                    </Button>
                  )}
                  {selectedTask.status === 'in-progress' && (
                    <Button
                      variant="success"
                      fullWidth
                      icon={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => {
                        updateTaskStatus(selectedTask.id, 'completed');
                        setSelectedTask(null);
                      }}
                    >
                      完成任务
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedTask(null)}
                  >
                    关闭
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
