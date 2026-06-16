import { useState, useRef } from 'react';
import {
  LogIn,
  Utensils,
  Footprints,
  Camera,
  LogOut,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Camera as CameraIcon,
  Send,
  X,
  Plus,
  Sparkles,
  Upload,
  FileImage,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import {
  ROOM_TYPE_LABEL,
  ROOM_STATUS_LABEL,
  TASK_TYPE_LABEL,
  type TaskType,
  type ServiceTask,
  type Room,
} from '@/types';
import { formatTime, formatCurrency, cn } from '@/utils';

const taskGroups: { type: TaskType; label: string; icon: any; gradient: string }[] = [
  {
    type: 'checkin',
    label: '待入住',
    icon: LogIn,
    gradient: 'from-primary-400 to-primary-600',
  },
  {
    type: 'feeding',
    label: '待喂食',
    icon: Utensils,
    gradient: 'from-amber-400 to-orange-500',
  },
  {
    type: 'walking',
    label: '待遛弯',
    icon: Footprints,
    gradient: 'from-success-400 to-emerald-600',
  },
  {
    type: 'photo',
    label: '待拍照',
    icon: Camera,
    gradient: 'from-info-400 to-blue-600',
  },
  {
    type: 'checkout',
    label: '待离店',
    icon: LogOut,
    gradient: 'from-purple-400 to-purple-600',
  },
];

export const Dashboard = () => {
  const {
    orders,
    rooms,
    getTodayTasks,
    getPetById,
    getOrderById,
    getOwnerById,
    getRoomById,
    updateTaskStatus,
    setRoomCleaned,
    addTaskAbnormalNote,
    addMessage,
    addPhoto,
    checkInOrder,
  } = useAppStore();

  const todayTasks = getTodayTasks();

  const [selectedTask, setSelectedTask] = useState<ServiceTask | null>(null);
  const [abnormalModalOpen, setAbnormalModalOpen] = useState(false);
  const [abnormalContent, setAbnormalContent] = useState('');
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [messageContent, setMessageContent] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const today = new Date().toDateString();

  const stats = {
    checkIn: orders.filter((o) => new Date(o.checkIn).toDateString() === today).length,
    checkOut: orders.filter((o) => new Date(o.checkOut).toDateString() === today).length,
    inHouse: orders.filter((o) => o.status === 'checked-in' || o.status === 'in-service').length,
    pendingTasks: todayTasks.filter((t) => t.status !== 'completed').length,
  };

  const getTasksByType = (type: TaskType) =>
    todayTasks.filter(
      (t) => t.type === type && (t.status === 'pending' || t.status === 'in-progress')
    );

  const handleCompleteTask = (task: ServiceTask) => {
    updateTaskStatus(task.id, 'completed');
    setSelectedTask(null);
  };

  const handleSaveAbnormalNote = () => {
    if (selectedTask && abnormalContent.trim()) {
      addTaskAbnormalNote(selectedTask.id, abnormalContent.trim());
      setAbnormalContent('');
      setAbnormalModalOpen(false);
      setSelectedTask({ ...selectedTask, abnormalNote: abnormalContent.trim() });
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSavePhoto = () => {
    if (selectedTask && photoPreview) {
      addPhoto(selectedTask.orderId, photoPreview, photoCaption || undefined, selectedTask.id);
      updateTaskStatus(selectedTask.id, 'completed');
      setPhotoPreview(null);
      setPhotoCaption('');
      setPhotoModalOpen(false);
      setSelectedTask(null);
    }
  };

  const handleSendMessage = () => {
    if (currentOrderId && messageContent.trim()) {
      addMessage(currentOrderId, 'to-owner', messageContent);
      setMessageContent('');
      setMessageModalOpen(false);
    }
  };

  const renderTaskItem = (task: ServiceTask) => {
    const order = getOrderById(task.orderId);
    const pet = order ? getPetById(order.petId) : undefined;
    const room = order ? getRoomById(order.roomId) : undefined;

    return (
      <div
        key={task.id}
        className={cn(
          'p-3 rounded-xl backdrop-blur border hover:shadow-card transition-all duration-200 cursor-pointer group',
          task.abnormalNote
            ? 'bg-danger-50/80 border-danger-200'
            : 'bg-white/60 border-white/80 hover:bg-white'
        )}
        onClick={() => setSelectedTask(task)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-sm text-secondary-500 truncate">
                {pet?.name || '未知宠物'}
              </span>
              <StatusBadge type="task" value={task.status} />
              {task.abnormalNote && (
                <span className="w-5 h-5 rounded-full bg-danger-500 text-white flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-3 h-3" />
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              <span>{formatTime(task.scheduledAt)}</span>
              {room && <span>· 房间 {room.roomNo}</span>}
            </div>
            {task.abnormalNote && (
              <div className="mt-2 flex items-start gap-1.5 p-2 rounded-lg bg-danger-100/50 text-danger-700 text-xs">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span className="line-clamp-2">{task.abnormalNote}</span>
              </div>
            )}
            {task.photoUrl && (
              <div className="mt-2 flex items-center gap-1.5 p-2 rounded-lg bg-info-50 text-info-700 text-xs">
                <FileImage className="w-3.5 h-3.5 flex-shrink-0" />
                <span>已上传照片</span>
              </div>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCompleteTask(task);
            }}
            className="w-8 h-8 rounded-lg bg-success-50 text-success-600 flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-success-100 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const renderRoomCard = (room: Room) => {
    const occupiedOrder = orders.find(
      (o) => o.roomId === room.id && (o.status === 'checked-in' || o.status === 'in-service')
    );
    const pet = occupiedOrder ? getPetById(occupiedOrder.petId) : undefined;

    const statusColors: Record<string, string> = {
      available: 'border-success-300 bg-success-50 hover:bg-success-100',
      occupied: 'border-primary-300 bg-primary-50 hover:bg-primary-100',
      cleaning: 'border-info-300 bg-info-50 hover:bg-info-100',
      maintenance: 'border-danger-300 bg-danger-50 hover:bg-danger-100',
    };

    return (
      <div
        key={room.id}
        className={cn(
          'relative p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer group',
          statusColors[room.status]
        )}
      >
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-lg font-bold text-secondary-500">房间 {room.roomNo}</p>
            <p className="text-xs text-gray-500">{ROOM_TYPE_LABEL[room.type]}</p>
          </div>
          <StatusBadge type="room" value={room.status} />
        </div>

        <div className="text-xs text-gray-600 mb-2">{formatCurrency(room.pricePerDay)}/天</div>

        {occupiedOrder && pet ? (
          <div className="pt-2 border-t border-black/5">
            <div className="flex items-center gap-2">
              {pet.avatar ? (
                <img
                  src={pet.avatar}
                  alt={pet.name}
                  className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary-200 flex items-center justify-center text-primary-700 text-xs font-bold">
                  {pet.name[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-500 truncate">{pet.name}</p>
                <p className="text-xs text-gray-500 truncate">{pet.breed}</p>
              </div>
            </div>
            {occupiedOrder.status === 'pending' && (
              <Button
                variant="success"
                size="sm"
                fullWidth
                className="mt-2"
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={(e) => {
                  e.stopPropagation();
                  checkInOrder(occupiedOrder.id);
                }}
              >
                确认入住
              </Button>
            )}
          </div>
        ) : (
          room.status === 'available' && (
            <div className="pt-2 border-t border-black/5 flex items-center justify-between">
              <span className="text-xs text-success-700 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {room.cleaned ? '已清洁' : '待清洁'}
              </span>
              {!room.cleaned && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setRoomCleaned(room.id, true);
                  }}
                  className="text-xs px-2 py-1 rounded-lg bg-white text-success-700 hover:bg-success-600 hover:text-white transition-colors shadow-sm"
                >
                  标记清洁
                </button>
              )}
            </div>
          )
        )}

        {room.status === 'cleaning' && (
          <div className="pt-2 border-t border-black/5">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setRoomCleaned(room.id, true);
              }}
              className="w-full text-xs py-1.5 rounded-lg bg-white text-info-700 hover:bg-info-600 hover:text-white transition-colors shadow-sm font-medium"
            >
              完成清洁
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="grid grid-cols-4 gap-5">
        {[
          { label: '今日入住', value: stats.checkIn, icon: LogIn, color: 'primary' },
          { label: '今日离店', value: stats.checkOut, icon: LogOut, color: 'purple' },
          { label: '在住宠物', value: stats.inHouse, icon: Sparkles, color: 'success' },
          { label: '待办任务', value: stats.pendingTasks, icon: Clock, color: 'info' },
        ].map((stat, idx) => (
          <Card key={stat.label} hover className="animate-fade-in-up" style={{ animationDelay: `${idx * 50}ms` }}>
            <CardBody className="flex items-center gap-4">
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl flex items-center justify-center',
                  stat.color === 'primary' && 'bg-primary-100 text-primary-600',
                  stat.color === 'purple' && 'bg-purple-100 text-purple-600',
                  stat.color === 'success' && 'bg-success-100 text-success-600',
                  stat.color === 'info' && 'bg-info-100 text-info-600'
                )}
              >
                <stat.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-3xl font-bold text-secondary-500">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-5">
        {taskGroups.map((group, idx) => {
          const tasks = getTasksByType(group.type);
          return (
            <Card
              key={group.type}
              className="animate-fade-in-up overflow-hidden"
              style={{ animationDelay: `${100 + idx * 50}ms` }}
            >
              <div
                className={cn(
                  'px-5 py-4 text-white bg-gradient-to-r',
                  group.gradient
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <group.icon className="w-5 h-5" />
                    <span className="font-semibold">{group.label}</span>
                  </div>
                  <span className="bg-white/25 backdrop-blur px-2.5 py-0.5 rounded-full text-sm font-bold">
                    {tasks.length}
                  </span>
                </div>
              </div>
              <CardBody className="space-y-2.5 max-h-80 overflow-auto">
                {tasks.length > 0 ? (
                  tasks.map(renderTaskItem)
                ) : (
                  <div className="py-8 text-center text-gray-400 text-sm">
                    <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>暂无任务</p>
                  </div>
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>

      <Card className="animate-fade-in-up" style={{ animationDelay: '350ms' }}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-secondary-500">房间状态总览</h3>
              <p className="text-sm text-gray-500 mt-0.5">点击房间可查看详情和快速操作</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              {(['available', 'occupied', 'cleaning', 'maintenance'] as const).map((s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      'w-3 h-3 rounded-full',
                      s === 'available' && 'bg-success-400',
                      s === 'occupied' && 'bg-primary-400',
                      s === 'cleaning' && 'bg-info-400',
                      s === 'maintenance' && 'bg-danger-400'
                    )}
                  ></span>
                  <span className="text-gray-600">{ROOM_STATUS_LABEL[s]}</span>
                </div>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-4 gap-4">
            {rooms.map(renderRoomCard)}
          </div>
        </CardBody>
      </Card>

      <Modal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        title={`任务详情 - ${TASK_TYPE_LABEL[selectedTask?.type || 'feeding']}`}
        size="md"
      >
        {selectedTask && (() => {
          const order = getOrderById(selectedTask.orderId);
          const pet = order ? getPetById(order.petId) : undefined;
          const room = order ? getRoomById(order.roomId) : undefined;
          const owner = pet ? getOwnerById(pet.ownerId) : undefined;

          return (
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50">
                {pet?.avatar ? (
                  <img
                    src={pet.avatar}
                    alt={pet.name}
                    className="w-16 h-16 rounded-2xl object-cover shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-bold">
                    {pet?.name[0] || '?'}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-lg font-bold text-secondary-500">{pet?.name}</h4>
                    <StatusBadge type="task-type" value={selectedTask.type} />
                    {selectedTask.abnormalNote && (
                      <span className="w-6 h-6 rounded-full bg-danger-500 text-white flex items-center justify-center">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {pet?.breed} · {pet?.age}岁 · 房间 {room?.roomNo}
                  </p>
                </div>
                <StatusBadge type="task" value={selectedTask.status} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">计划时间</p>
                  <p className="font-semibold text-secondary-500">
                    {formatTime(selectedTask.scheduledAt)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">负责人</p>
                  <p className="font-semibold text-secondary-500">
                    {selectedTask.assignedTo || '未分配'}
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
                    <AlertTriangle className="w-3.5 h-3.5" />
                    异常记录
                  </p>
                  <p className="text-sm text-secondary-500">{selectedTask.abnormalNote}</p>
                </div>
              )}

              {selectedTask.photoUrl && (
                <div className="p-4 rounded-xl bg-info-50 border border-info-100">
                  <p className="text-xs text-info-600 mb-2 font-medium flex items-center gap-1">
                    <CameraIcon className="w-3.5 h-3.5" />
                    已上传照片
                  </p>
                  <img
                    src={selectedTask.photoUrl}
                    alt="任务照片"
                    className="w-full max-h-48 object-cover rounded-lg"
                  />
                </div>
              )}

              {order?.notes && (
                <div className="p-4 rounded-xl bg-primary-50 border border-primary-100">
                  <p className="text-xs text-primary-600 mb-1 font-medium">特殊要求</p>
                  <p className="text-sm text-secondary-500">{order.notes}</p>
                </div>
              )}

              {owner && (
                <div className="p-4 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">主人信息</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-secondary-500">{owner.name}</p>
                      <p className="text-sm text-gray-500">{owner.phone}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<MessageCircle className="w-4 h-4" />}
                      onClick={() => {
                        setCurrentOrderId(order.id);
                        setMessageModalOpen(true);
                      }}
                    >
                      发送消息
                    </Button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2 flex-wrap">
                <Button
                  variant="primary"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => handleCompleteTask(selectedTask)}
                >
                  标记完成
                </Button>
                <Button
                  variant="danger"
                  icon={<AlertTriangle className="w-4 h-4" />}
                  onClick={() => setAbnormalModalOpen(true)}
                >
                  {selectedTask.abnormalNote ? '修改异常' : '异常备注'}
                </Button>
                {selectedTask.type === 'photo' && (
                  <Button
                    variant="secondary"
                    icon={<CameraIcon className="w-4 h-4" />}
                    onClick={() => setPhotoModalOpen(true)}
                  >
                    {selectedTask.photoUrl ? '重新拍照' : '上传照片'}
                  </Button>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      <Modal
        isOpen={abnormalModalOpen}
        onClose={() => setAbnormalModalOpen(false)}
        title="记录异常情况"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-danger-50 border border-danger-200">
            <p className="text-sm text-danger-700 flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>异常记录会在任务卡片、订单详情和服务任务看板中显著标记，方便交接班跟进处理。</span>
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary-500 mb-2">
              异常描述
            </label>
            <textarea
              value={abnormalContent}
              onChange={(e) => setAbnormalContent(e.target.value)}
              placeholder="请详细描述异常情况，如宠物状态异常、身体不适、不进食等..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-danger-400 focus:outline-none text-sm resize-none transition-colors"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['食欲不振', '精神萎靡', '呕吐', '腹泻', '不配合遛弯', '有攻击性倾向'].map((t) => (
              <button
                key={t}
                onClick={() => setAbnormalContent((prev) => (prev ? prev + '，' : '') + t)}
                className="text-xs px-3 py-1.5 rounded-full bg-danger-50 text-danger-700 hover:bg-danger-100 transition-colors border border-danger-200"
              >
                + {t}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => setAbnormalModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="danger"
              fullWidth
              icon={<Plus className="w-4 h-4" />}
              onClick={handleSaveAbnormalNote}
              disabled={!abnormalContent.trim()}
            >
              保存异常记录
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={photoModalOpen}
        onClose={() => {
          setPhotoModalOpen(false);
          setPhotoPreview(null);
          setPhotoCaption('');
        }}
        title="上传宠物照片"
        size="md"
      >
        <div className="p-6 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          {photoPreview ? (
            <div className="relative rounded-2xl overflow-hidden border-2 border-gray-200">
              <img
                src={photoPreview}
                alt="预览"
                className="w-full max-h-64 object-cover"
              />
              <button
                onClick={() => setPhotoPreview(null)}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-16 rounded-2xl border-2 border-dashed border-gray-300 hover:border-primary-400 hover:bg-primary-50 transition-all flex flex-col items-center justify-center gap-3 text-gray-500 hover:text-primary-600"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <Upload className="w-8 h-8" />
              </div>
              <div className="text-center">
                <p className="font-medium">点击选择图片</p>
                <p className="text-xs text-gray-400 mt-1">支持 JPG、PNG 格式</p>
              </div>
            </button>
          )}
          <div>
            <label className="block text-sm font-medium text-secondary-500 mb-2">
              照片说明
            </label>
            <input
              type="text"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder="例如：今天在院子里晒太阳~"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm transition-colors"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['用餐照片', '遛弯照片', '玩耍照片', '休息照片', '萌照'].map((t) => (
              <button
                key={t}
                onClick={() => setPhotoCaption(t)}
                className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-700 transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => {
                setPhotoModalOpen(false);
                setPhotoPreview(null);
                setPhotoCaption('');
              }}
            >
              取消
            </Button>
            <Button
              variant="primary"
              fullWidth
              icon={<CameraIcon className="w-4 h-4" />}
              onClick={handleSavePhoto}
              disabled={!photoPreview}
            >
              上传并完成任务
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={messageModalOpen}
        onClose={() => setMessageModalOpen(false)}
        title="发送消息给主人"
        size="sm"
      >
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary-500 mb-2">
              消息内容
            </label>
            <textarea
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="请输入要发送给主人的消息..."
              rows={4}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm resize-none transition-colors"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['宠物状态良好，请放心~', '已完成今日喂食', '刚刚遛弯回来，玩得很开心！', '给您发了几张照片，请查收'].map((t) => (
              <button
                key={t}
                onClick={() => setMessageContent(t)}
                className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-primary-100 hover:text-primary-700 transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => setMessageModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              fullWidth
              icon={<Send className="w-4 h-4" />}
              onClick={handleSendMessage}
              disabled={!messageContent.trim()}
            >
              发送消息
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
