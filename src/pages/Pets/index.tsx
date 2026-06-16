import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Phone,
  MapPin,
  MessageCircle,
  CalendarDays,
  Scale,
  ShieldAlert,
  Heart,
  Filter,
  PawPrint,
  User,
  X,
  Clock,
  ClipboardList,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import {
  VACCINE_STATUS_LABEL,
  type Pet,
  type PetGender,
  type VaccineStatus,
} from '@/types';
import { formatDate, formatCurrency, cn } from '@/utils';

const vaccineFilters: { value: VaccineStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'up-to-date', label: '已接种' },
  { value: 'due-soon', label: '即将到期' },
  { value: 'expired', label: '已过期' },
];

export const PetList = () => {
  const {
    pets,
    owners,
    orders,
    getOwnerById,
    getTasksByOrder,
    addPet,
    addOwner,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [vaccineFilter, setVaccineFilter] = useState<VaccineStatus | 'all'>('all');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    breed: '',
    age: '',
    gender: 'male' as PetGender,
    weight: '',
    personality: [] as string[],
    vaccineStatus: 'up-to-date' as VaccineStatus,
    dietaryRestrictions: '',
    ownerName: '',
    ownerPhone: '',
    ownerWechat: '',
    ownerAddress: '',
  });

  const personalityOptions = ['活泼', '亲人', '安静', '胆小', '友好', '爱玩', '独立', '粘人', '聪明', '护食', '温顺', '高冷'];

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      if (vaccineFilter !== 'all' && pet.vaccineStatus !== vaccineFilter) return false;
      if (searchQuery) {
        const owner = getOwnerById(pet.ownerId);
        const query = searchQuery.toLowerCase();
        return (
          pet.name.toLowerCase().includes(query) ||
          pet.breed.toLowerCase().includes(query) ||
          owner?.name.toLowerCase().includes(query) ||
          owner?.phone.includes(query)
        );
      }
      return true;
    });
  }, [pets, vaccineFilter, searchQuery, getOwnerById]);

  const togglePersonality = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      personality: prev.personality.includes(tag)
        ? prev.personality.filter((t) => t !== tag)
        : [...prev.personality, tag],
    }));
  };

  const handleCreatePet = () => {
    if (!formData.name || !formData.breed || !formData.ownerName || !formData.ownerPhone) {
      alert('请填写必填项');
      return;
    }

    const owner = addOwner({
      name: formData.ownerName,
      phone: formData.ownerPhone,
      wechat: formData.ownerWechat || undefined,
      address: formData.ownerAddress || undefined,
    });

    addPet({
      ownerId: owner.id,
      name: formData.name,
      breed: formData.breed,
      age: parseInt(formData.age) || 0,
      gender: formData.gender,
      weight: parseFloat(formData.weight) || 0,
      personality: formData.personality,
      vaccineStatus: formData.vaccineStatus,
      dietaryRestrictions: formData.dietaryRestrictions || undefined,
    });

    setCreateModalOpen(false);
    setFormData({
      name: '',
      breed: '',
      age: '',
      gender: 'male',
      weight: '',
      personality: [],
      vaccineStatus: 'up-to-date',
      dietaryRestrictions: '',
      ownerName: '',
      ownerPhone: '',
      ownerWechat: '',
      ownerAddress: '',
    });
  };

  const getPetOrders = (petId: string) => orders.filter((o) => o.petId === petId);

  const renderPetCard = (pet: Pet, idx: number) => {
    const owner = getOwnerById(pet.ownerId);
    const petOrders = getPetOrders(pet.id);
    const activeOrder = petOrders.find(
      (o) => o.status === 'checked-in' || o.status === 'in-service'
    );

    return (
      <Card
        key={pet.id}
        hover
        className="cursor-pointer animate-fade-in-up"
        style={{ animationDelay: `${idx * 40}ms` }}
        onClick={() => setSelectedPet(pet)}
      >
        <CardBody className="p-0">
          <div className="relative">
            {pet.avatar ? (
              <img
                src={pet.avatar}
                alt={pet.name}
                className="w-full h-40 object-cover rounded-t-2xl"
              />
            ) : (
              <div className="w-full h-40 bg-gradient-to-br from-primary-100 via-primary-50 to-orange-50 flex items-center justify-center rounded-t-2xl">
                <PawPrint className="w-16 h-16 text-primary-300" />
              </div>
            )}
            {activeOrder && (
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-500 text-white text-xs font-medium shadow-card">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  在住中
                </span>
              </div>
            )}
            <div className="absolute top-3 right-3">
              <StatusBadge type="vaccine" value={pet.vaccineStatus} />
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="text-lg font-bold text-secondary-500">{pet.name}</h4>
                <p className="text-sm text-gray-500">{pet.breed}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-secondary-500">{pet.age}岁</p>
                <p className="text-xs text-gray-400">{pet.gender === 'male' ? '♂ 公' : '♀ 母'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {pet.personality.slice(0, 4).map((p) => (
                <span
                  key={p}
                  className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
                >
                  {p}
                </span>
              ))}
              {pet.personality.length > 4 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                  +{pet.personality.length - 4}
                </span>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="w-3.5 h-3.5 text-primary-500" />
                <span className="text-gray-600 truncate flex-1">{owner?.name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-3.5 h-3.5 text-success-500" />
                <span className="text-gray-600 truncate flex-1">{owner?.phone}</span>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-400">寄养 {petOrders.length} 次</span>
              <span className="text-xs font-medium text-primary-500 hover:text-primary-600">
                查看详情 →
              </span>
            </div>
          </div>
        </CardBody>
      </Card>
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
                  placeholder="搜索宠物名、品种、主人..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 w-80 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm transition-colors"
                />
              </div>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100">
                {vaccineFilters.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setVaccineFilter(f.value)}
                    className={cn(
                      'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                      vaccineFilter === f.value
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-gray-500 hover:text-secondary-500'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-500">
                共 <span className="font-bold text-secondary-500">{filteredPets.length}</span> 只宠物
              </div>
              <Button icon={<Plus className="w-4 h-4" />} onClick={() => setCreateModalOpen(true)}>
                新增档案
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {filteredPets.length > 0 ? (
        <div className="grid grid-cols-4 gap-5">
          {filteredPets.map(renderPetCard)}
        </div>
      ) : (
        <Card>
          <CardBody className="py-16 text-center">
            <Filter className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">暂无匹配的宠物档案</p>
          </CardBody>
        </Card>
      )}

      {selectedPet && (() => {
        const owner = getOwnerById(selectedPet.ownerId);
        const petOrders = getPetOrders(selectedPet.id);

        return (
          <div className="fixed inset-0 z-50 flex animate-fade-in">
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setSelectedPet(null)}
            />
            <div className="ml-auto w-[560px] bg-white shadow-popover h-full flex flex-col animate-fade-in-up">
              <div className="relative h-52 flex-shrink-0">
                {selectedPet.avatar ? (
                  <img
                    src={selectedPet.avatar}
                    alt={selectedPet.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary-200 via-primary-100 to-orange-100 flex items-center justify-center">
                    <PawPrint className="w-24 h-24 text-white/60" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <button
                  onClick={() => setSelectedPet(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-black/30 backdrop-blur flex items-center justify-center text-white hover:bg-black/50 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-5 right-5">
                  <div className="flex items-end justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{selectedPet.name}</h3>
                      <p className="text-white/80 text-sm mt-0.5">{selectedPet.breed}</p>
                    </div>
                    <StatusBadge type="vaccine" value={selectedPet.vaccineStatus} />
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto p-6 space-y-6">
                <div className="grid grid-cols-4 gap-3">
                  <div className="p-3 rounded-2xl bg-gray-50 text-center">
                    <p className="text-xs text-gray-500 mb-1">年龄</p>
                    <p className="font-bold text-lg text-secondary-500">{selectedPet.age}</p>
                    <p className="text-xs text-gray-400">岁</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-gray-50 text-center">
                    <p className="text-xs text-gray-500 mb-1">性别</p>
                    <p className="font-bold text-lg text-secondary-500">
                      {selectedPet.gender === 'male' ? '♂' : '♀'}
                    </p>
                    <p className="text-xs text-gray-400">
                      {selectedPet.gender === 'male' ? '公' : '母'}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-gray-50 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Scale className="w-3 h-3 text-gray-400" />
                    </div>
                    <p className="font-bold text-lg text-secondary-500">{selectedPet.weight}</p>
                    <p className="text-xs text-gray-400">公斤</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-gray-50 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <ClipboardList className="w-3 h-3 text-gray-400" />
                    </div>
                    <p className="font-bold text-lg text-secondary-500">{petOrders.length}</p>
                    <p className="text-xs text-gray-400">次寄养</p>
                  </div>
                </div>

                <div>
                  <h5 className="font-semibold text-secondary-500 mb-2.5 flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-pink-500" />
                    性格特征
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedPet.personality.length > 0 ? (
                      selectedPet.personality.map((p) => (
                        <span
                          key={p}
                          className="px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-sm font-medium"
                        >
                          {p}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-400">暂无记录</span>
                    )}
                  </div>
                </div>

                {selectedPet.dietaryRestrictions && (
                  <div className="p-4 rounded-2xl bg-danger-50 border border-danger-100">
                    <h5 className="font-semibold text-danger-700 mb-1.5 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      饮食禁忌
                    </h5>
                    <p className="text-sm text-secondary-500">{selectedPet.dietaryRestrictions}</p>
                  </div>
                )}

                <div className="p-5 rounded-2xl bg-gradient-to-br from-secondary-50 to-gray-50 border border-gray-100">
                  <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-primary-500" />
                    主人信息
                  </h5>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-primary-500 flex items-center justify-center text-white font-bold">
                        {owner?.name[0]}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-secondary-500">{owner?.name}</p>
                        <p className="text-sm text-gray-500">档案登记主人</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href={`tel:${owner?.phone}`}
                        className="flex items-center gap-2 p-3 rounded-xl bg-white hover:bg-success-50 border border-gray-100 transition-colors group"
                      >
                        <Phone className="w-4 h-4 text-success-500 group-hover:scale-110 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500">电话</p>
                          <p className="text-sm font-medium text-secondary-500 truncate">{owner?.phone}</p>
                        </div>
                      </a>
                      {owner?.wechat && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-white border border-gray-100">
                          <MessageCircle className="w-4 h-4 text-info-500" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500">微信</p>
                            <p className="text-sm font-medium text-secondary-500 truncate">{owner.wechat}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    {owner?.address && (
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-white border border-gray-100">
                        <MapPin className="w-4 h-4 text-danger-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">地址</p>
                          <p className="text-sm text-secondary-500">{owner.address}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {petOrders.length > 0 && (
                  <div>
                    <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-info-500" />
                      寄养记录
                      <span className="text-xs text-gray-400 font-normal">
                        ({petOrders.length}次)
                      </span>
                    </h5>
                    <div className="space-y-2">
                      {petOrders.slice(0, 5).map((order) => {
                        const tasks = getTasksByOrder(order.id);
                        const completedTasks = tasks.filter((t) => t.status === 'completed').length;
                        return (
                          <div
                            key={order.id}
                            className="p-4 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-gray-400" />
                                <span className="text-sm text-gray-500">
                                  {formatDate(order.checkIn)} → {formatDate(order.checkOut)}
                                </span>
                              </div>
                              <StatusBadge type="order" value={order.status} />
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">
                                任务完成 {completedTasks}/{tasks.length}
                              </span>
                              <span className="font-medium text-primary-600">
                                {formatCurrency(order.deposit)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 border-t border-gray-100 bg-gray-50/70 flex gap-3">
                <Button variant="outline" fullWidth>
                  编辑档案
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  icon={<Plus className="w-4 h-4" />}
                >
                  创建寄养订单
                </Button>
              </div>
            </div>
          </div>
        );
      })()}

      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="新增宠物档案"
        size="lg"
      >
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                <PawPrint className="w-5 h-5 text-primary-500" />
                宠物基本信息
              </h5>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">名字 *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="宠物名字"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">品种 *</label>
                    <input
                      type="text"
                      value={formData.breed}
                      onChange={(e) => setFormData((p) => ({ ...p, breed: e.target.value }))}
                      placeholder="如金毛、英短"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">年龄</label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData((p) => ({ ...p, age: e.target.value }))}
                      placeholder="岁"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">性别</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData((p) => ({ ...p, gender: e.target.value as PetGender }))}
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    >
                      <option value="male">公</option>
                      <option value="female">母</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-500 mb-1.5">体重(kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.weight}
                      onChange={(e) => setFormData((p) => ({ ...p, weight: e.target.value }))}
                      placeholder="0.0"
                      className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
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
                          'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                          formData.personality.includes(tag)
                            ? 'bg-primary-500 text-white shadow-sm'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
                    onChange={(e) => setFormData((p) => ({ ...p, vaccineStatus: e.target.value as VaccineStatus }))}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                  >
                    {vaccineFilters
                      .filter((f) => f.value !== 'all')
                      .map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">饮食禁忌 / 特殊说明</label>
                  <textarea
                    value={formData.dietaryRestrictions}
                    onChange={(e) => setFormData((p) => ({ ...p, dietaryRestrictions: e.target.value }))}
                    placeholder="如过敏食物、疾病史、用药说明等..."
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm resize-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <h5 className="font-semibold text-secondary-500 mb-3 flex items-center gap-1.5">
                <User className="w-5 h-5 text-success-500" />
                主人联系信息
              </h5>
              <div className="space-y-3 p-4 rounded-2xl bg-gray-50/70 border border-gray-100">
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">主人姓名 *</label>
                  <input
                    type="text"
                    value={formData.ownerName}
                    onChange={(e) => setFormData((p) => ({ ...p, ownerName: e.target.value }))}
                    placeholder="请输入姓名"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">联系电话 *</label>
                  <input
                    type="tel"
                    value={formData.ownerPhone}
                    onChange={(e) => setFormData((p) => ({ ...p, ownerPhone: e.target.value }))}
                    placeholder="请输入手机号"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">微信号</label>
                  <input
                    type="text"
                    value={formData.ownerWechat}
                    onChange={(e) => setFormData((p) => ({ ...p, ownerWechat: e.target.value }))}
                    placeholder="用于发送照片和消息"
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-secondary-500 mb-1.5">联系地址</label>
                  <textarea
                    value={formData.ownerAddress}
                    onChange={(e) => setFormData((p) => ({ ...p, ownerAddress: e.target.value }))}
                    placeholder="接送服务使用的地址"
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm bg-white resize-none"
                  />
                </div>

                {owners.length > 0 && (
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">快速选择已有主人：</p>
                    <div className="space-y-1.5 max-h-32 overflow-auto">
                      {owners.map((o) => (
                        <button
                          key={o.id}
                          onClick={() =>
                            setFormData((p) => ({
                              ...p,
                              ownerName: o.name,
                              ownerPhone: o.phone,
                              ownerWechat: o.wechat || '',
                              ownerAddress: o.address || '',
                            }))
                          }
                          className="w-full p-2.5 rounded-xl bg-white text-left hover:bg-primary-50 flex items-center gap-2.5 transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-bold">
                            {o.name[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-secondary-500 truncate">
                              {o.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{o.phone}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="ghost"
              fullWidth
              onClick={() => setCreateModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              fullWidth
              size="lg"
              icon={<Plus className="w-4 h-4" />}
              onClick={handleCreatePet}
            >
              创建档案
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
