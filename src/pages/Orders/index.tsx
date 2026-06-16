import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit,
  Filter,
  CalendarDays,
  MapPin,
  Scissors,
  Car,
  Clock,
  X,
  CheckCircle2,
  MessageCircle,
  Camera,
  AlertCircle,
  AlertTriangle,
  ChevronRight,
  Send,
  Home,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import {
  ROOM_TYPE_LABEL,
  ROOM_TYPE_PRICE,
  ORDER_STATUS_LABEL,
  TASK_TYPE_LABEL,
  type Order,
  type OrderStatus,
  type RoomType,
} from '@/types';
import { formatDate, formatDateTime, formatTime, formatCurrency, calculateDays, cn } from '@/utils';

const statusFilters: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待入住' },
  { value: 'checked-in', label: '在住中' },
  { value: 'ready-checkout', label: '待离店' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

interface FormErrors {
  petName?: string;
  breed?: string;
  ownerName?: string;
  ownerPhone?: string;
  existingPetId?: string;
  roomId?: string;
  checkIn?: string;
  checkOut?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
}

export const OrderList = () => {
  const navigate = useNavigate();
  const {
    orders,
    pets,
    rooms,
    owners,
    getPetById,
    getRoomById,
    getOwnerById,
    getTasksByOrder,
    getMessagesByOrder,
    getPhotosByOrder,
    addOrder,
    updateOrderStatus,
    addOwner,
    addPet,
    addMessage,
    checkInOrder,
  } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (searchQuery) {
        const pet = getPetById(order.petId);
        const owner = pet ? getOwnerById(pet.ownerId) : null;
        const query = searchQuery.toLowerCase();
        return (
          order.id.toLowerCase().includes(query) ||
          pet?.name.toLowerCase().includes(query) ||
          owner?.name.toLowerCase().includes(query) ||
          owner?.phone.includes(query)
        );
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery, getPetById, getOwnerById]);

  const [formData, setFormData] = useState<{
    petName: string;
    breed: string;
    age: string;
    gender: 'male' | 'female';
    weight: string;
    ownerName: string;
    ownerPhone: string;
    ownerWechat: string;
    ownerAddress: string;
    isNewPet: boolean;
    existingPetId: string;
    roomType: RoomType;
    roomId: string;
    checkIn: string;
    checkOut: string;
    needBath: boolean;
    needPickup: boolean;
    needDropoff: boolean;
    pickupAddress: string;
    dropoffAddress: string;
    deposit: number;
    notes: string;
    personality: string[];
    vaccineStatus: 'up-to-date' | 'due-soon' | 'expired';
    dietaryRestrictions: string;
  }>({
    petName: '',
    breed: '',
    age: '',
    gender: 'male',
    weight: '',
    ownerName: '',
    ownerPhone: '',
    ownerWechat: '',
    ownerAddress: '',
    isNewPet: true,
    existingPetId: '',
    roomType: 'standard' as RoomType,
    roomId: '',
    checkIn: formatDate(new Date(), 'YYYY-MM-DD') + 'T10:00',
    checkOut: formatDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 'YYYY-MM-DD') + 'T18:00',
    needBath: false,
    needPickup: false,
    needDropoff: false,
    pickupAddress: '',
    dropoffAddress: '',
    deposit: 300,
    notes: '',
    personality: [] as string[],
    vaccineStatus: 'up-to-date' as const,
    dietaryRestrictions: '',
  });

  const personalityOptions = ['活泼', '亲人', '安静', '胆小', '友好', '爱玩', '独立', '粘人'];

  const availableRooms = rooms.filter(
    (r) => r.type === formData.roomType && (r.status === 'available' || r.id === formData.roomId)
  );

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};

    if (formData.isNewPet) {
      if (!formData.petName.trim()) errors.petName = '请填写宠物名字';
      if (!formData.breed.trim()) errors.breed = '请填写宠物品种';
      if (!formData.ownerName.trim()) errors.ownerName = '请填写主人姓名';
      if (!formData.ownerPhone.trim()) {
        errors.ownerPhone = '请填写联系电话';
      } else if (!/^1[3-9]\d{9}$/.test(formData.ownerPhone.trim())) {
        errors.ownerPhone = '请输入正确的11位手机号';
      }
    } else {
      if (!formData.existingPetId) errors.existingPetId = '请选择一只宠物';
    }

    const selectedRoom = formData.roomId
      ? rooms.find((r) => r.id === formData.roomId)
      : availableRooms[0];
    if (!selectedRoom) errors.roomId = '该房型暂无可用房间，请选择其他房型';

    if (!formData.checkIn) {
      errors.checkIn = '请选择入住时间';
    } else if (!formData.checkOut) {
      errors.checkOut = '请选择离店时间';
    } else if (new Date(formData.checkOut) <= new Date(formData.checkIn)) {
      errors.checkOut = '离店时间必须晚于入住时间';
    }

    if (formData.needPickup && !formData.pickupAddress.trim()) {
      errors.pickupAddress = '选择了接宠服务，请填写接宠地址';
    }
    if (formData.needDropoff && !formData.dropoffAddress.trim()) {
      errors.dropoffAddress = '选择了送宠服务，请填写送宠地址';
    }

    return errors;
  };

  const handleCreateOrder = () => {
    const errors = validateForm();
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      if (firstError) {
        alert(firstError);
      }
      return;
    }

    let ownerId = '';
    let petId = '';

    if (formData.isNewPet) {
      const owner = addOwner({
        name: formData.ownerName,
        phone: formData.ownerPhone,
        wechat: formData.ownerWechat || undefined,
        address: formData.ownerAddress || undefined,
      });
      ownerId = owner.id;

      const pet = addPet({
        ownerId,
        name: formData.petName,
        breed: formData.breed,
        age: parseInt(formData.age) || 0,
        gender: formData.gender,
        weight: parseFloat(formData.weight) || 0,
        personality: formData.personality,
        vaccineStatus: formData.vaccineStatus,
        dietaryRestrictions: formData.dietaryRestrictions || undefined,
      });
      petId = pet.id;
    } else {
      const existingPet = pets.find((p) => p.id === formData.existingPetId);
      if (existingPet) {
        petId = existingPet.id;
        ownerId = existingPet.ownerId;
      }
    }

    const selectedRoom = formData.roomId
      ? rooms.find((r) => r.id === formData.roomId)
      : availableRooms[0];

    if (!selectedRoom) return;

    addOrder({
      petId,
      roomId: selectedRoom.id,
      checkIn: new Date(formData.checkIn).toISOString(),
      checkOut: new Date(formData.checkOut).toISOString(),
      roomType: formData.roomType,
      needBath: formData.needBath,
      needPickup: formData.needPickup,
      needDropoff: formData.needDropoff,
      pickupAddress: formData.pickupAddress || undefined,
      dropoffAddress: formData.dropoffAddress || undefined,
      deposit: formData.deposit,
      status: 'pending',
      notes: formData.notes || undefined,
    });

    setCreateModalOpen(false);
    resetForm();
    setFormErrors({});
  };

  const resetForm = () => {
    setFormData({
      petName: '',
      breed: '',
      age: '',
      gender: 'male',
      weight: '',
      ownerName: '',
      ownerPhone: '',
      ownerWechat: '',
      ownerAddress: '',
      isNewPet: true,
      existingPetId: '',
      roomType: 'standard',
      roomId: '',
      checkIn: formatDate(new Date(), 'YYYY-MM-DD') + 'T10:00',
      checkOut: formatDate(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), 'YYYY-MM-DD') + 'T18:00',
      needBath: false,
      needPickup: false,
      needDropoff: false,
      pickupAddress: '',
      dropoffAddress: '',
      deposit: 300,
      notes: '',
      personality: [],
      vaccineStatus: 'up-to-date',
      dietaryRestrictions: '',
    });
  };

  const togglePersonality = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      personality: prev.personality.includes(tag)
        ? prev.personality.filter((t) => t !== tag)
        : [...prev.personality, tag],
    }));
  };

  const estimatedTotal = useMemo(() => {
    const days = calculateDays(
      new Date(formData.checkIn).toISOString(),
      new Date(formData.checkOut).toISOString()
    );
    const roomFee = days * ROOM_TYPE_PRICE[formData.roomType];
    const bathFee = formData.needBath ? 128 : 0;
    const pickupFee = formData.needPickup ? 68 : 0;
    const dropoffFee = formData.needDropoff ? 68 : 0;
    return roomFee + bathFee + pickupFee + dropoffFee;
  }, [formData]);

  const renderOrderRow = (order: Order, idx: number) => {
    const pet = getPetById(order.petId);
    const room = getRoomById(order.roomId);
    const owner = pet ? getOwnerById(pet.ownerId) : null;
    const days = calculateDays(order.checkIn, order.checkOut);

    return (
      <tr
        key={order.id}
        className="border-b border-gray-100 hover:bg-gray-50/70 transition-colors cursor-pointer group animate-fade-in-up"
        style={{ animationDelay: `${idx * 30}ms` }}
        onClick={() => setSelectedOrder(order)}
      >
        <td className="px-6 py-4">
          <span className="text-sm font-mono text-secondary-500 font-medium">{order.id.slice(-8).toUpperCase()}</span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-3">
            {pet?.avatar ? (
              <img src={pet.avatar} alt={pet.name} className="w-10 h-10 rounded-xl object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                {pet?.name[0] || '?'}
              </div>
            )}
            <div>
              <p className="font-semibold text-secondary-500">{pet?.name}</p>
              <p className="text-xs text-gray-500">{pet?.breed}</p>
            </div>
          </div>
        </td>
        <td className="px-6 py-4">
          <div>
            <p className="text-sm font-medium text-secondary-500">{owner?.name}</p>
            <p className="text-xs text-gray-500">{owner?.phone}</p>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-1.5">
            <Home className="w-3.5 h-3.5 text-primary-500" />
            <span className="text-sm font-medium text-secondary-500">房间 {room?.roomNo}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{ROOM_TYPE_LABEL[order.roomType]}</p>
        </td>
        <td className="px-6 py-4">
          <p className="text-sm text-secondary-500">{formatDate(order.checkIn)}</p>
          <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
            <ChevronRight className="w-3 h-3" />
            <span>{formatDate(order.checkOut)}</span>
            <span className="bg-gray-100 px-1.5 rounded">共{days}天</span>
          </div>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {order.needBath && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">
                <Scissors className="w-3 h-3" />洗护
              </span>
            )}
            {order.needPickup && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                <Car className="w-3 h-3" />接
              </span>
            )}
            {order.needDropoff && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                <Car className="w-3 h-3" />送
              </span>
            )}
          </div>
        </td>
        <td className="px-6 py-4">
          <StatusBadge type="order" value={order.status} />
        </td>
        <td className="px-6 py-4 text-right">
          <p className="font-bold text-lg text-secondary-500">{formatCurrency(order.deposit + days * ROOM_TYPE_PRICE[order.roomType])}</p>
          <p className="text-xs text-gray-500">押金 {formatCurrency(order.deposit)}</p>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition-colors">
              <Eye className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-secondary-500 transition-colors">
              <Edit className="w-4 h-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索订单号、宠物名、主人..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 w-80 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm transition-colors"
                />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100">
                {statusFilters.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setStatusFilter(f.value)}
                    className={cn(
                      'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                      statusFilter === f.value
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-gray-500 hover:text-secondary-500'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <Button
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setCreateModalOpen(true)}
            >
              新建订单
            </Button>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50/70 border-y border-gray-100">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">订单号</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">宠物</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">主人</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">房间</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">入住/离店</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">服务</th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">金额</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.length > 0 ? (
                filteredOrders.map(renderOrderRow)
              ) : (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <div className="text-gray-400">
                      <Filter className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>暂无匹配的订单</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedOrder && (() => {
        const pet = getPetById(selectedOrder.petId);
        const room = getRoomById(selectedOrder.roomId);
        const owner = pet ? getOwnerById(pet.ownerId) : null;
        const orderTasks = getTasksByOrder(selectedOrder.id);
        const orderMessages = getMessagesByOrder(selectedOrder.id);
        const orderPhotos = getPhotosByOrder(selectedOrder.id);
        const days = calculateDays(selectedOrder.checkIn, selectedOrder.checkOut);

        return (
          <div className="fixed inset-0 z-50 flex animate-fade-in">
            <div className="absolute inset-0 bg-black/30" onClick={() => setSelectedOrder(null)} />
            <div className="ml-auto w-[600px] bg-white shadow-popover h-full flex flex-col animate-fade-in-up">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-primary-50 to-transparent">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-secondary-500">订单详情</h3>
                    <StatusBadge type="order" value={selectedOrder.status} />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono">{selectedOrder.id}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-white hover:text-secondary-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6 space-y-6">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100">
                  {pet?.avatar ? (
                    <img src={pet.avatar} alt={pet.name} className="w-20 h-20 rounded-2xl object-cover shadow-card" />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold">
                      {pet?.name[0]}
                    </div>
                  )}
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-secondary-500">{pet?.name}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{pet?.breed} · {pet?.age}岁 · {pet?.gender === 'male' ? '公' : '母'}</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {pet?.personality.map((p) => (
                        <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">{p}</span>
                      ))}
                    </div>
                  </div>
                  <StatusBadge type="vaccine" value={pet?.vaccineStatus || 'up-to-date'} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">主人</p>
                    <p className="font-semibold text-secondary-500">{owner?.name}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{owner?.phone}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">房间</p>
                    <p className="font-semibold text-secondary-500">房间 {room?.roomNo}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{ROOM_TYPE_LABEL[selectedOrder.roomType]}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">入住时间</p>
                    <p className="font-semibold text-secondary-500 flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-primary-500" />
                      {formatDateTime(selectedOrder.checkIn)}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">离店时间</p>
                    <p className="font-semibold text-secondary-500 flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-purple-500" />
                      {formatDateTime(selectedOrder.checkOut)}
                    </p>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div className="p-4 rounded-2xl bg-primary-50 border border-primary-100">
                    <p className="text-xs text-primary-600 mb-1 font-medium">特殊要求</p>
                    <p className="text-sm text-secondary-500">{selectedOrder.notes}</p>
                  </div>
                )}

                {pet?.dietaryRestrictions && (
                  <div className="p-4 rounded-2xl bg-danger-50 border border-danger-100">
                    <p className="text-xs text-danger-600 mb-1 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      饮食禁忌
                    </p>
                    <p className="text-sm text-secondary-500">{pet.dietaryRestrictions}</p>
                  </div>
                )}

                <div>
                  <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-500" />
                    服务记录
                    <span className="text-xs text-gray-400 font-normal">({orderTasks.length}条)</span>
                  </h5>
                  <div className="space-y-2">
                    {orderTasks.slice(0, 8).map((task) => (
                      <div
                        key={task.id}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-xl transition-colors',
                          task.abnormalNote
                            ? 'bg-danger-50 border border-danger-100'
                            : 'bg-gray-50 hover:bg-gray-100'
                        )}
                      >
                        <div className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                          task.status === 'completed' ? 'bg-success-100 text-success-600' :
                          task.status === 'in-progress' ? 'bg-info-100 text-info-600' : 'bg-gray-200 text-gray-500'
                        )}>
                          {task.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-secondary-500">{TASK_TYPE_LABEL[task.type]}</span>
                            <StatusBadge type="task-type" value={task.type} />
                            {task.abnormalNote && (
                              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-danger-100 text-danger-700 font-medium">
                                <AlertTriangle className="w-3 h-3" />
                                异常
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            计划 {formatTime(task.scheduledAt)}
                            {task.completedAt && ` · 完成 ${formatTime(task.completedAt)}`}
                          </p>
                          {task.abnormalNote && (
                            <p className="text-xs text-danger-700 mt-1.5 bg-white/60 p-2 rounded-lg">
                              <AlertTriangle className="w-3 h-3 inline mr-1" />
                              {task.abnormalNote}
                            </p>
                          )}
                          {task.notes && !task.abnormalNote && (
                            <p className="text-xs text-gray-600 mt-1.5">{task.notes}</p>
                          )}
                        </div>
                        <StatusBadge type="task" value={task.status} />
                      </div>
                    ))}
                  </div>
                </div>

                {orderPhotos.length > 0 && (
                  <div>
                    <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-2">
                      <Camera className="w-4 h-4 text-info-500" />
                      照片记录
                      <span className="text-xs text-gray-400 font-normal">({orderPhotos.length}张)</span>
                    </h5>
                    <div className="grid grid-cols-3 gap-2">
                      {orderPhotos.map((photo) => (
                        <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                          <img src={photo.url} alt={photo.caption || '照片'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                          {photo.caption && (
                            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
                              <p className="text-white text-xs truncate">{photo.caption}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-purple-500" />
                    消息记录
                  </h5>
                  <div className="space-y-3 max-h-64 overflow-auto p-4 rounded-2xl bg-gray-50">
                    {orderMessages.length > 0 ? (
                      orderMessages.map((msg) => (
                        <div key={msg.id} className={cn(
                          'flex',
                          msg.direction === 'from-owner' ? 'justify-start' :
                          msg.direction === 'to-owner' ? 'justify-end' : 'justify-center'
                        )}>
                          {msg.direction === 'system' ? (
                            <div className="text-xs text-gray-400 py-1 px-3 rounded-full bg-gray-200/50">
                              {msg.content}
                            </div>
                          ) : (
                            <div className={cn(
                              'max-w-[75%] px-4 py-2.5 rounded-2xl text-sm',
                              msg.direction === 'to-owner' ? 'bg-primary-500 text-white rounded-br-md' : 'bg-white shadow-sm rounded-bl-md'
                            )}>
                              <p>{msg.content}</p>
                              <p className={cn(
                                'text-xs mt-1 opacity-70',
                                msg.direction === 'to-owner' ? 'text-white' : 'text-gray-400'
                              )}>{formatTime(msg.createdAt)}</p>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-gray-400 text-sm py-4">暂无消息记录</p>
                    )}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      placeholder="输入消息..."
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && messageText.trim()) {
                          addMessage(selectedOrder.id, 'to-owner', messageText);
                          setMessageText('');
                        }
                      }}
                      className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                    <Button
                      size="md"
                      icon={<Send className="w-4 h-4" />}
                      onClick={() => {
                        if (messageText.trim()) {
                          addMessage(selectedOrder.id, 'to-owner', messageText);
                          setMessageText('');
                        }
                      }}
                    >
                      发送
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/70 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">房费 ({days}天 × {formatCurrency(ROOM_TYPE_PRICE[selectedOrder.roomType])})</span>
                    <span className="font-medium text-secondary-500">{formatCurrency(days * ROOM_TYPE_PRICE[selectedOrder.roomType])}</span>
                  </div>
                  {selectedOrder.needBath && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">洗护服务</span>
                      <span className="font-medium text-secondary-500">{formatCurrency(128)}</span>
                    </div>
                  )}
                  {selectedOrder.needPickup && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">接宠服务</span>
                      <span className="font-medium text-secondary-500">{formatCurrency(68)}</span>
                    </div>
                  )}
                  {selectedOrder.needDropoff && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">送宠服务</span>
                      <span className="font-medium text-secondary-500">{formatCurrency(68)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">已收押金</span>
                    <span className="font-medium text-success-600">-{formatCurrency(selectedOrder.deposit)}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200 flex justify-between">
                    <span className="font-semibold text-secondary-500">预估尾款</span>
                    <span className="text-xl font-bold text-primary-600">
                      {formatCurrency(Math.max(
                        days * ROOM_TYPE_PRICE[selectedOrder.roomType] +
                        (selectedOrder.needBath ? 128 : 0) +
                        (selectedOrder.needPickup ? 68 : 0) +
                        (selectedOrder.needDropoff ? 68 : 0) -
                        selectedOrder.deposit,
                        0
                      ))}
                    </span>
                  </div>
                </div>
                <div className="flex gap-3">
                  {selectedOrder.status === 'pending' && (
                    <Button
                      variant="success"
                      fullWidth
                      icon={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => {
                        checkInOrder(selectedOrder.id);
                        setSelectedOrder({ ...selectedOrder, status: 'checked-in' });
                      }}
                    >
                      确认入住
                    </Button>
                  )}
                  {(selectedOrder.status === 'checked-in' || selectedOrder.status === 'in-service') && (
                    <Button
                      variant="primary"
                      fullWidth
                      onClick={() => updateOrderStatus(selectedOrder.id, 'ready-checkout')}
                    >
                      准备离店
                    </Button>
                  )}
                  {selectedOrder.status === 'ready-checkout' && (
                    <Button
                      variant="success"
                      fullWidth
                      onClick={() => navigate('/billing')}
                    >
                      前往结算
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="创建寄养订单"
        size="xl"
      >
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 p-1 rounded-xl bg-gray-100 w-fit">
            <button
              onClick={() => setFormData((p) => ({ ...p, isNewPet: true }))}
              className={cn(
                'px-5 py-2 rounded-lg text-sm font-medium transition-all',
                formData.isNewPet ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >
              新宠物登记
            </button>
            <button
              onClick={() => setFormData((p) => ({ ...p, isNewPet: false }))}
              className={cn(
                'px-5 py-2 rounded-lg text-sm font-medium transition-all',
                !formData.isNewPet ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-500'
              )}
            >
              选择已有宠物
            </button>
          </div>

          {formData.isNewPet ? (
            <div className="grid grid-cols-2 gap-5">
              <div>
                <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-600 text-xs font-bold">1</span>
                  </div>
                  宠物信息
                </h5>
                <div className="space-y-3 p-4 rounded-2xl bg-gray-50">
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">宠物名字 *</label>
                    <input
                      type="text"
                      value={formData.petName}
                      onChange={(e) => setFormData((p) => ({ ...p, petName: e.target.value }))}
                      placeholder="豆豆"
                      className={cn(
                        'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                        formErrors.petName
                          ? 'border-danger-400 focus:border-danger-500 focus:ring-2 focus:ring-danger-100'
                          : 'border-gray-200 focus:border-primary-400'
                      )}
                    />
                    {formErrors.petName && (
                      <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {formErrors.petName}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-secondary-500 mb-1.5">品种 *</label>
                      <input
                        type="text"
                        value={formData.breed}
                        onChange={(e) => setFormData((p) => ({ ...p, breed: e.target.value }))}
                        placeholder="金毛寻回犬"
                        className={cn(
                          'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                          formErrors.breed
                            ? 'border-danger-400 focus:border-danger-500'
                            : 'border-gray-200 focus:border-primary-400'
                        )}
                      />
                      {formErrors.breed && (
                        <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {formErrors.breed}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-500 mb-1.5">年龄</label>
                      <input
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData((p) => ({ ...p, age: e.target.value }))}
                        placeholder="3"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-secondary-500 mb-1.5">性别</label>
                      <select
                        value={formData.gender}
                        onChange={(e) => setFormData((p) => ({ ...p, gender: e.target.value as 'male' | 'female' }))}
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                      >
                        <option value="male">公</option>
                        <option value="female">母</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-500 mb-1.5">体重 (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.weight}
                        onChange={(e) => setFormData((p) => ({ ...p, weight: e.target.value }))}
                        placeholder="25.5"
                        className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">性格特征</label>
                    <div className="flex flex-wrap gap-2">
                      {personalityOptions.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => togglePersonality(tag)}
                          className={cn(
                            'px-3 py-1 rounded-full text-xs font-medium transition-all',
                            formData.personality.includes(tag)
                              ? 'bg-primary-500 text-white'
                              : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'
                          )}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">疫苗状态</label>
                    <select
                      value={formData.vaccineStatus}
                      onChange={(e) => setFormData((p) => ({ ...p, vaccineStatus: e.target.value as any }))}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                    >
                      <option value="up-to-date">已接种</option>
                      <option value="due-soon">即将到期</option>
                      <option value="expired">已过期</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">饮食禁忌</label>
                    <textarea
                      value={formData.dietaryRestrictions}
                      onChange={(e) => setFormData((p) => ({ ...p, dietaryRestrictions: e.target.value }))}
                      placeholder="如对鸡肉过敏、需要吃处方粮等..."
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white resize-none"
                    />
                  </div>
                </div>
              </div>
              <div>
                <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-lg bg-success-100 flex items-center justify-center">
                    <span className="text-success-600 text-xs font-bold">2</span>
                  </div>
                  主人信息
                </h5>
                <div className="space-y-3 p-4 rounded-2xl bg-gray-50">
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">主人姓名 *</label>
                    <input
                      type="text"
                      value={formData.ownerName}
                      onChange={(e) => setFormData((p) => ({ ...p, ownerName: e.target.value }))}
                      placeholder="张小明"
                      className={cn(
                        'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                        formErrors.ownerName
                          ? 'border-danger-400 focus:border-danger-500'
                          : 'border-gray-200 focus:border-primary-400'
                      )}
                    />
                    {formErrors.ownerName && (
                      <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {formErrors.ownerName}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">联系电话 *</label>
                    <input
                      type="tel"
                      value={formData.ownerPhone}
                      onChange={(e) => setFormData((p) => ({ ...p, ownerPhone: e.target.value }))}
                      placeholder="13812345678"
                      className={cn(
                        'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                        formErrors.ownerPhone
                          ? 'border-danger-400 focus:border-danger-500'
                          : 'border-gray-200 focus:border-primary-400'
                      )}
                    />
                    {formErrors.ownerPhone && (
                      <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {formErrors.ownerPhone}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">微信号</label>
                    <input
                      type="text"
                      value={formData.ownerWechat}
                      onChange={(e) => setFormData((p) => ({ ...p, ownerWechat: e.target.value }))}
                      placeholder="wx_123456"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">联系地址</label>
                    <textarea
                      value={formData.ownerAddress}
                      onChange={(e) => setFormData((p) => ({ ...p, ownerAddress: e.target.value }))}
                      placeholder="用于接送服务的地址"
                      rows={2}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-gray-50">
              <label className="block text-sm font-medium text-secondary-500 mb-2">选择宠物 *</label>
              <div className="grid grid-cols-3 gap-3">
                {pets.map((pet) => {
                  const petOwner = getOwnerById(pet.ownerId);
                  return (
                    <button
                      key={pet.id}
                      onClick={() => setFormData((p) => ({ ...p, existingPetId: pet.id }))}
                      className={cn(
                        'p-3 rounded-xl border-2 text-left transition-all flex items-center gap-3',
                        formData.existingPetId === pet.id
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-200 bg-white hover:border-primary-200'
                      )}
                    >
                      {pet.avatar ? (
                        <img src={pet.avatar} alt={pet.name} className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                          {pet.name[0]}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-secondary-500 truncate">{pet.name}</p>
                        <p className="text-xs text-gray-500 truncate">{pet.breed}</p>
                        <p className="text-xs text-gray-400 truncate">{petOwner?.name}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              {formErrors.existingPetId && (
                <p className="text-xs text-danger-600 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {formErrors.existingPetId}
                </p>
              )}
            </div>
          )}

          <div className="border-t border-gray-100 pt-6">
            <h5 className="font-semibold text-secondary-500 mb-4 flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-lg bg-info-100 flex items-center justify-center">
                <span className="text-info-600 text-xs font-bold">3</span>
              </div>
              寄养信息
            </h5>
            <div className="grid grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-secondary-500 mb-1.5">房型选择</label>
                <div className="space-y-2">
                  {(['standard', 'deluxe', 'suite'] as RoomType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setFormData((p) => ({ ...p, roomType: type, roomId: '' }))}
                      className={cn(
                        'w-full p-3 rounded-xl border-2 text-left transition-all',
                        formData.roomType === type
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-200'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-secondary-500">{ROOM_TYPE_LABEL[type]}</span>
                        <span className="text-sm font-bold text-primary-600">{formatCurrency(ROOM_TYPE_PRICE[type])}/天</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {type === 'standard' && '舒适基础 · 适合中小型宠物'}
                        {type === 'deluxe' && '宽敞空间 · 独立观景位'}
                        {type === 'suite' && '豪华套房 · 带活动区域'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-500 mb-1.5">选择房间</label>
                <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-gray-50 min-h-[180px]">
                  {availableRooms.length > 0 ? (
                    availableRooms.map((room) => (
                      <button
                        key={room.id}
                        onClick={() => setFormData((p) => ({ ...p, roomId: room.id }))}
                        className={cn(
                          'p-2 rounded-xl border-2 text-center transition-all',
                          formData.roomId === room.id
                            ? 'border-success-400 bg-success-50'
                            : 'border-white bg-white hover:border-success-200'
                        )}
                      >
                        <p className="font-bold text-secondary-500">{room.roomNo}</p>
                        <p className="text-xs text-gray-500">{ROOM_TYPE_LABEL[room.type]}</p>
                      </button>
                    ))
                  ) : (
                    <div className="col-span-2 flex items-center justify-center text-gray-400 text-sm">
                      该房型暂无可用房间
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">入住时间</label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="datetime-local"
                      value={formData.checkIn}
                      onChange={(e) => setFormData((p) => ({ ...p, checkIn: e.target.value }))}
                      className={cn(
                        'w-full pl-10 pr-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                        formErrors.checkIn
                          ? 'border-danger-400 focus:border-danger-500'
                          : 'border-gray-200 focus:border-primary-400'
                      )}
                    />
                  </div>
                  {formErrors.checkIn && (
                    <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.checkIn}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">离店时间</label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="datetime-local"
                      value={formData.checkOut}
                      onChange={(e) => setFormData((p) => ({ ...p, checkOut: e.target.value }))}
                      className={cn(
                        'w-full pl-10 pr-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                        formErrors.checkOut
                          ? 'border-danger-400 focus:border-danger-500'
                          : 'border-gray-200 focus:border-primary-400'
                      )}
                    />
                  </div>
                  {formErrors.checkOut && (
                    <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.checkOut}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">押金金额</label>
                  <input
                    type="number"
                    value={formData.deposit}
                    onChange={(e) => setFormData((p) => ({ ...p, deposit: parseInt(e.target.value) || 0 }))}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-500 mb-2">附加服务</label>
            <div className="grid grid-cols-3 gap-3">
              <label className={cn(
                'flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all',
                formData.needBath ? 'border-purple-300 bg-purple-50' : 'border-gray-200 hover:border-purple-200'
              )}>
                <input
                  type="checkbox"
                  checked={formData.needBath}
                  onChange={(e) => setFormData((p) => ({ ...p, needBath: e.target.checked }))}
                  className="w-5 h-5 rounded text-purple-600"
                />
                <div className="flex items-center gap-2 flex-1">
                  <Scissors className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="font-medium text-sm text-secondary-500">洗护服务</p>
                    <p className="text-xs text-gray-500">精洗 + 造型 · {formatCurrency(128)}</p>
                  </div>
                </div>
              </label>
              <label className={cn(
                'flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all',
                formData.needPickup ? 'border-amber-300 bg-amber-50' : 'border-gray-200 hover:border-amber-200'
              )}>
                <input
                  type="checkbox"
                  checked={formData.needPickup}
                  onChange={(e) => setFormData((p) => ({ ...p, needPickup: e.target.checked }))}
                  className="w-5 h-5 rounded text-amber-600"
                />
                <div className="flex items-center gap-2 flex-1">
                  <Car className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="font-medium text-sm text-secondary-500">上门接宠</p>
                    <p className="text-xs text-gray-500">专车接送 · {formatCurrency(68)}</p>
                  </div>
                </div>
              </label>
              <label className={cn(
                'flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all',
                formData.needDropoff ? 'border-emerald-300 bg-emerald-50' : 'border-gray-200 hover:border-emerald-200'
              )}>
                <input
                  type="checkbox"
                  checked={formData.needDropoff}
                  onChange={(e) => setFormData((p) => ({ ...p, needDropoff: e.target.checked }))}
                  className="w-5 h-5 rounded text-emerald-600"
                />
                <div className="flex items-center gap-2 flex-1">
                  <Car className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="font-medium text-sm text-secondary-500">离店送回</p>
                    <p className="text-xs text-gray-500">专车送达 · {formatCurrency(68)}</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {(formData.needPickup || formData.needDropoff) && (
            <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50/50">
              {formData.needPickup && (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-secondary-500 mb-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    接宠地址 *
                  </label>
                  <input
                    type="text"
                    value={formData.pickupAddress}
                    onChange={(e) => setFormData((p) => ({ ...p, pickupAddress: e.target.value }))}
                    placeholder="请输入接宠详细地址"
                    className={cn(
                      'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                      formErrors.pickupAddress
                        ? 'border-danger-400 focus:border-danger-500'
                        : 'border-amber-200 focus:border-amber-400'
                    )}
                  />
                  {formErrors.pickupAddress && (
                    <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.pickupAddress}
                    </p>
                  )}
                </div>
              )}
              {formData.needDropoff && (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-secondary-500 mb-1.5">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    送宠地址 *
                  </label>
                  <input
                    type="text"
                    value={formData.dropoffAddress}
                    onChange={(e) => setFormData((p) => ({ ...p, dropoffAddress: e.target.value }))}
                    placeholder="请输入送宠详细地址"
                    className={cn(
                      'w-full px-4 py-2.5 rounded-xl border-2 focus:outline-none text-sm bg-white transition-colors',
                      formErrors.dropoffAddress
                        ? 'border-danger-400 focus:border-danger-500'
                        : 'border-emerald-200 focus:border-emerald-400'
                    )}
                  />
                  {formErrors.dropoffAddress && (
                    <p className="text-xs text-danger-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {formErrors.dropoffAddress}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-secondary-500 mb-1.5">备注要求</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
              placeholder="特殊饮食要求、用药说明、性格注意事项等..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-primary-50 to-orange-50 border border-primary-100">
            <div>
              <p className="text-sm text-gray-500">预估总费用</p>
              <p className="text-3xl font-bold text-primary-600 mt-1">{formatCurrency(estimatedTotal)}</p>
              <p className="text-xs text-gray-500 mt-1">
                {calculateDays(new Date(formData.checkIn).toISOString(), new Date(formData.checkOut).toISOString())} 天
                {formData.needBath && ' · 含洗护'}
                {formData.needPickup && ' · 含接宠'}
                {formData.needDropoff && ' · 含送宠'}
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => { setCreateModalOpen(false); resetForm(); }}>
                取消
              </Button>
              <Button
                icon={<Plus className="w-4 h-4" />}
                size="lg"
                onClick={handleCreateOrder}
              >
                创建订单
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
