import { useState, useMemo } from 'react';
import {
  Receipt,
  Wallet,
  CreditCard,
  Smartphone,
  Banknote,
  FileText,
  Download,
  CheckCircle2,
  Clock,
  ChevronRight,
  PawPrint,
  User,
  Phone,
  Search,
  CalendarDays,
  Scissors,
  Car,
  Home,
  Sparkles,
  Printer,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import {
  ROOM_TYPE_LABEL,
  ROOM_TYPE_PRICE,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  type Billing,
  type Order,
  type PaymentMethod,
} from '@/types';
import {
  formatDate,
  formatDateTime,
  formatCurrency,
  calculateDays,
  cn,
} from '@/utils';

type BillingTab = 'pending' | 'history';

export const BillingCenter = () => {
  const {
    orders,
    billings,
    getPetById,
    getRoomById,
    getOwnerById,
    getTasksByOrder,
    createBilling,
    payBilling,
    updateOrderStatus,
    calculateBilling,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<BillingTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBilling, setSelectedBilling] = useState<Billing | null>(null);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [currentBillingOrderId, setCurrentBillingOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wechat');
  const [invoiceInfo, setInvoiceInfo] = useState({
    needInvoice: false,
    title: '',
    taxNo: '',
    email: '',
  });

  const pendingOrders = useMemo(() => {
    return orders
      .filter((o) => {
        if (o.status !== 'ready-checkout') return false;
        if (searchQuery) {
          const pet = getPetById(o.petId);
          const owner = pet ? getOwnerById(pet.ownerId) : null;
          const query = searchQuery.toLowerCase();
          return (
            o.id.toLowerCase().includes(query) ||
            pet?.name.toLowerCase().includes(query) ||
            owner?.name.toLowerCase().includes(query) ||
            owner?.phone.includes(query)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.checkOut).getTime() - new Date(a.checkOut).getTime());
  }, [orders, searchQuery, getPetById, getOwnerById]);

  const historyBillings = useMemo(() => {
    return billings
      .filter((b) => {
        if (b.status === 'pending' && activeTab === 'history') return false;
        if (searchQuery) {
          const order = orders.find((o) => o.id === b.orderId);
          const pet = order ? getPetById(order.petId) : undefined;
          const owner = pet ? getOwnerById(pet.ownerId) : null;
          const query = searchQuery.toLowerCase();
          return (
            b.id.toLowerCase().includes(query) ||
            order?.id.toLowerCase().includes(query) ||
            pet?.name.toLowerCase().includes(query) ||
            owner?.name.toLowerCase().includes(query)
          );
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [billings, orders, searchQuery, activeTab, getPetById, getOwnerById]);

  const pendingSummary = useMemo(() => {
    const total = pendingOrders.reduce((sum, o) => {
      const calc = calculateBilling(o.id);
      return sum + calc.totalAmount;
    }, 0);
    const depositTotal = pendingOrders.reduce((sum, o) => sum + o.deposit, 0);
    return { count: pendingOrders.length, total, depositTotal };
  }, [pendingOrders, calculateBilling]);

  const handlePay = () => {
    if (!currentBillingOrderId) return;
    const billing = billings.find((b) => b.orderId === currentBillingOrderId);
    if (billing) {
      payBilling(billing.id, paymentMethod);
      updateOrderStatus(currentBillingOrderId, 'completed');
    }
    setPayModalOpen(false);
    setCurrentBillingOrderId(null);
  };

  const openPayModal = (orderId: string) => {
    const existingBilling = billings.find((b) => b.orderId === orderId);
    if (!existingBilling) {
      createBilling(orderId);
    }
    setCurrentBillingOrderId(orderId);
    setPayModalOpen(true);
  };

  const getBillingForOrder = (orderId: string) => billings.find((b) => b.orderId === orderId);

  const renderPendingOrder = (order: Order, idx: number) => {
    const pet = getPetById(order.petId);
    const room = getRoomById(order.roomId);
    const owner = pet ? getOwnerById(pet.ownerId) : null;
    const days = calculateDays(order.checkIn, order.checkOut);
    const calc = calculateBilling(order.id);
    const tasks = getTasksByOrder(order.id);
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;

    return (
      <Card key={order.id} hover className="animate-fade-in-up" style={{ animationDelay: `${idx * 50}ms` }}>
        <CardBody className="p-0">
          <div className="flex">
            <div className="w-48 bg-gradient-to-br from-primary-50 to-orange-50 p-5 flex flex-col items-center justify-center border-r border-gray-100">
              {pet?.avatar ? (
                <img src={pet.avatar} alt={pet.name} className="w-20 h-20 rounded-2xl object-cover shadow-card mb-3" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center mb-3">
                  <PawPrint className="w-10 h-10 text-primary-500" />
                </div>
              )}
              <h4 className="text-lg font-bold text-secondary-500">{pet?.name}</h4>
              <p className="text-xs text-gray-500">{pet?.breed}</p>
            </div>

            <div className="flex-1 p-5 flex flex-col justify-between">
              <div className="grid grid-cols-4 gap-5 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <User className="w-3 h-3" />主人
                  </p>
                  <p className="font-medium text-secondary-500">{owner?.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" />{owner?.phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <Home className="w-3 h-3" />房间
                  </p>
                  <p className="font-medium text-secondary-500">{room?.roomNo} · {ROOM_TYPE_LABEL[order.roomType]}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatCurrency(ROOM_TYPE_PRICE[order.roomType])}/天 × {days}天</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" />入住
                  </p>
                  <p className="font-medium text-secondary-500">{formatDate(order.checkIn)}</p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <ChevronRight className="w-3 h-3 text-primary-500" />
                    <span className="text-xs text-gray-500">{formatDate(order.checkOut)}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">服务进度</p>
                  <p className="font-medium text-secondary-500">{completedTasks}/{tasks.length}</p>
                  <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-success-400 to-success-500 rounded-full"
                      style={{ width: `${tasks.length ? (completedTasks / tasks.length) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge type="order" value={order.status} />
                  {order.needBath && (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-purple-50 text-purple-700">
                      <Scissors className="w-3 h-3" />洗护
                    </span>
                  )}
                  {(order.needPickup || order.needDropoff) && (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">
                      <Car className="w-3 h-3" />
                      {order.needPickup && '接'}
                      {order.needPickup && order.needDropoff && '/'}
                      {order.needDropoff && '送'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">尾款</p>
                    <p className="text-2xl font-bold text-primary-600">
                      {formatCurrency(calc.totalAmount)}
                    </p>
                  </div>
                  <Button
                    size="lg"
                    icon={<Wallet className="w-4 h-4" />}
                    onClick={() => openPayModal(order.id)}
                  >
                    立即结算
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    );
  };

  const renderHistoryBilling = (billing: Billing, idx: number) => {
    const order = orders.find((o) => o.id === billing.orderId);
    const pet = order ? getPetById(order.petId) : undefined;
    const owner = pet ? getOwnerById(pet.ownerId) : undefined;

    return (
      <div
        key={billing.id}
        className="group p-5 rounded-2xl bg-white border border-gray-100 hover:border-primary-200 hover:shadow-card-hover transition-all cursor-pointer animate-fade-in-up"
        style={{ animationDelay: `${idx * 40}ms` }}
        onClick={() => setSelectedBilling(billing)}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success-400 to-success-600 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-secondary-500 font-mono text-sm">{billing.id.slice(-10).toUpperCase()}</p>
              <p className="text-xs text-gray-500">{formatDateTime(billing.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge type="billing" value={billing.status} />
            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 mb-1">宠物</p>
            <p className="font-medium text-secondary-500">{pet?.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">主人</p>
            <p className="font-medium text-secondary-500">{owner?.name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">支付方式</p>
            <p className="font-medium text-secondary-500">
              {billing.paymentMethod ? PAYMENT_METHOD_LABEL[billing.paymentMethod] : '-'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-1">实收金额</p>
            <p className="text-xl font-bold text-success-600">{formatCurrency(billing.totalAmount)}</p>
          </div>
        </div>
      </div>
    );
  };

  const currentOrderForPay = currentBillingOrderId ? orders.find((o) => o.id === currentBillingOrderId) : null;
  const currentCalc = currentBillingOrderId ? calculateBilling(currentBillingOrderId) : null;
  const currentBilling = currentBillingOrderId ? getBillingForOrder(currentBillingOrderId) : null;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="grid grid-cols-4 gap-5">
        <Card hover>
          <CardBody className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center">
              <Clock className="w-7 h-7 text-primary-600" />
            </div>
            <div>
              <p className="text-3xl font-bold text-secondary-500">{pendingSummary.count}</p>
              <p className="text-sm text-gray-500">待结算订单</p>
            </div>
          </CardBody>
        </Card>
        <Card hover>
          <CardBody className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-warning-100 bg-orange-100 flex items-center justify-center">
              <Wallet className="w-7 h-7 text-orange-600" />
            </div>
            <div>
              <p className="text-3xl font-bold text-secondary-500">{formatCurrency(pendingSummary.depositTotal)}</p>
              <p className="text-sm text-gray-500">已收押金</p>
            </div>
          </CardBody>
        </Card>
        <Card hover>
          <CardBody className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-success-100 flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-success-600" />
            </div>
            <div>
              <p className="text-3xl font-bold text-secondary-500">{formatCurrency(pendingSummary.total)}</p>
              <p className="text-sm text-gray-500">待收尾款</p>
            </div>
          </CardBody>
        </Card>
        <Card hover>
          <CardBody className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-info-100 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-info-600" />
            </div>
            <div>
              <p className="text-3xl font-bold text-secondary-500">
                {billings.filter((b) => b.status === 'paid').length}
              </p>
              <p className="text-sm text-gray-500">已完成结算</p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100">
                <button
                  onClick={() => setActiveTab('pending')}
                  className={cn(
                    'px-5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
                    activeTab === 'pending'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-secondary-500'
                  )}
                >
                  <Clock className="w-4 h-4" />
                  待结算
                  {pendingOrders.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs">
                      {pendingOrders.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={cn(
                    'px-5 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5',
                    activeTab === 'history'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-secondary-500'
                  )}
                >
                  <FileText className="w-4 h-4" />
                  结算记录
                  {historyBillings.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-700 text-xs">
                      {historyBillings.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索订单、宠物、主人..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 w-72 rounded-xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-sm transition-colors"
                />
              </div>
              {activeTab === 'history' && (
                <Button variant="outline" icon={<Download className="w-4 h-4" />}>
                  导出报表
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardBody>
          {activeTab === 'pending' ? (
            pendingOrders.length > 0 ? (
              <div className="space-y-4">
                {pendingOrders.map(renderPendingOrder)}
              </div>
            ) : (
              <div className="py-20 text-center">
                <CheckCircle2 className="w-20 h-20 mx-auto mb-4 text-success-300" />
                <p className="text-lg font-medium text-secondary-500">太棒了！</p>
                <p className="text-sm text-gray-500 mt-1">暂无待结算订单</p>
              </div>
            )
          ) : (
            historyBillings.length > 0 ? (
              <div className="space-y-3">
                {historyBillings.map(renderHistoryBilling)}
              </div>
            ) : (
              <div className="py-20 text-center">
                <FileText className="w-20 h-20 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium text-secondary-500">暂无结算记录</p>
              </div>
            )
          )}
        </CardBody>
      </Card>

      {selectedBilling && (() => {
        const order = orders.find((o) => o.id === selectedBilling.orderId);
        const pet = order ? getPetById(order.petId) : undefined;
        const room = order ? getRoomById(order.roomId) : undefined;
        const owner = pet ? getOwnerById(pet.ownerId) : undefined;
        const days = order ? calculateDays(order.checkIn, order.checkOut) : 0;

        return (
          <div className="fixed inset-0 z-50 flex animate-fade-in">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSelectedBilling(null)} />
            <div className="ml-auto w-[520px] bg-white h-full flex flex-col shadow-popover animate-fade-in-up">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-success-50 to-emerald-50">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge type="billing" value={selectedBilling.status} />
                  </div>
                  <h3 className="text-xl font-bold text-secondary-500">结算单详情</h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{selectedBilling.id}</p>
                </div>
                <button
                  onClick={() => setSelectedBilling(null)}
                  className="w-9 h-9 rounded-xl hover:bg-white/60 flex items-center justify-center text-gray-400 hover:text-secondary-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-6 space-y-6">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-primary-50 to-orange-50 border border-primary-100">
                  <div className="flex items-center gap-4">
                    {pet?.avatar ? (
                      <img src={pet.avatar} alt={pet.name} className="w-16 h-16 rounded-2xl object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center">
                        <PawPrint className="w-8 h-8 text-primary-500" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-secondary-500">{pet?.name}</h4>
                      <p className="text-sm text-gray-600">{pet?.breed} · {ROOM_TYPE_LABEL[order?.roomType || 'standard']}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Home className="w-4 h-4" />
                      房费 ({days}天 × {formatCurrency(ROOM_TYPE_PRICE[order?.roomType || 'standard'])})
                    </div>
                    <span className="font-medium text-secondary-500">{formatCurrency(selectedBilling.roomFee)}</span>
                  </div>

                  {selectedBilling.bathFee > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Scissors className="w-4 h-4 text-purple-500" />
                        洗护服务
                      </div>
                      <span className="font-medium text-secondary-500">{formatCurrency(selectedBilling.bathFee)}</span>
                    </div>
                  )}

                  {selectedBilling.pickupFee > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Car className="w-4 h-4 text-amber-500" />
                        接宠服务
                      </div>
                      <span className="font-medium text-secondary-500">{formatCurrency(selectedBilling.pickupFee)}</span>
                    </div>
                  )}

                  {selectedBilling.dropoffFee > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-500">
                        <Car className="w-4 h-4 text-emerald-500" />
                        送宠服务
                      </div>
                      <span className="font-medium text-secondary-500">{formatCurrency(selectedBilling.dropoffFee)}</span>
                    </div>
                  )}

                  <div className="h-px bg-gray-100 my-2"></div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">费用小计</span>
                    <span className="font-medium text-secondary-500">
                      {formatCurrency(
                        selectedBilling.roomFee +
                        selectedBilling.bathFee +
                        selectedBilling.pickupFee +
                        selectedBilling.dropoffFee
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">已收押金</span>
                    <span className="font-medium text-success-600">-{formatCurrency(selectedBilling.deposit)}</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-r from-success-50 to-emerald-50 border border-success-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-success-600 font-medium mb-1">实付金额</p>
                      <p className="text-3xl font-bold text-success-700">
                        {formatCurrency(selectedBilling.totalAmount)}
                      </p>
                    </div>
                    {selectedBilling.paymentMethod && (
                      <div className="text-right">
                        <p className="text-xs text-gray-500 mb-1">支付方式</p>
                        <p className="font-medium text-secondary-500">
                          {PAYMENT_METHOD_LABEL[selectedBilling.paymentMethod]}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">入住时间</p>
                    <p className="text-sm font-medium text-secondary-500">
                      {order && formatDateTime(order.checkIn)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-gray-50">
                    <p className="text-xs text-gray-500 mb-1">离店时间</p>
                    <p className="text-sm font-medium text-secondary-500">
                      {order && formatDateTime(order.checkOut)}
                    </p>
                  </div>
                </div>

                {owner && (
                  <div className="p-4 rounded-xl border border-gray-100">
                    <p className="text-xs text-gray-500 mb-2">主人信息</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                        {owner.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-secondary-500">{owner.name}</p>
                        <p className="text-sm text-gray-500">{owner.phone}</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedBilling.paidAt && (
                  <div className="p-4 rounded-xl bg-success-50 border border-success-100">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-success-600" />
                      <div>
                        <p className="font-medium text-success-700">支付完成</p>
                        <p className="text-xs text-success-600">{formatDateTime(selectedBilling.paidAt)}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/70 flex gap-3">
                <Button variant="outline" fullWidth icon={<Printer className="w-4 h-4" />}>
                  打印小票
                </Button>
                <Button variant="primary" fullWidth icon={<Download className="w-4 h-4" />}>
                  下载凭证
                </Button>
              </div>
            </div>
          </div>
        );
      })()}

      <Modal
        isOpen={payModalOpen}
        onClose={() => {
          setPayModalOpen(false);
          setCurrentBillingOrderId(null);
        }}
        title="订单结算"
        size="md"
      >
        {currentOrderForPay && currentCalc && (
          <div className="p-6 space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-primary-50 to-orange-50 border border-primary-100">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500">应付尾款</p>
                  <p className="text-4xl font-bold text-primary-600 mt-1">
                    {formatCurrency(currentCalc.totalAmount)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500 mb-1">
                    {(() => {
                      const pet = getPetById(currentOrderForPay.petId);
                      return pet?.name;
                    })()}
                  </p>
                  <StatusBadge type="order" value={currentOrderForPay.status} />
                </div>
              </div>
              <div className="space-y-2 pt-4 border-t border-primary-100/50">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">房费</span>
                  <span className="text-secondary-500">{formatCurrency(currentCalc.roomFee)}</span>
                </div>
                {currentCalc.bathFee > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">洗护</span>
                    <span className="text-secondary-500">{formatCurrency(currentCalc.bathFee)}</span>
                  </div>
                )}
                {(currentCalc.pickupFee > 0 || currentCalc.dropoffFee > 0) && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">接送服务</span>
                    <span className="text-secondary-500">
                      {formatCurrency(currentCalc.pickupFee + currentCalc.dropoffFee)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm pt-2 border-t border-primary-100/50">
                  <span className="text-gray-600">押金抵扣</span>
                  <span className="text-success-600 font-medium">-{formatCurrency(currentCalc.deposit)}</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-secondary-500 mb-3">选择支付方式</p>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { key: 'wechat', label: '微信支付', icon: Smartphone, color: 'text-green-500', bg: 'bg-green-50' },
                  { key: 'alipay', label: '支付宝', icon: CreditCard, color: 'text-blue-500', bg: 'bg-blue-50' },
                  { key: 'cash', label: '现金', icon: Banknote, color: 'text-orange-500', bg: 'bg-orange-50' },
                  { key: 'card', label: '银行卡', icon: Wallet, color: 'text-purple-500', bg: 'bg-purple-50' },
                ] as const).map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setPaymentMethod(m.key)}
                    className={cn(
                      'p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3',
                      paymentMethod === m.key
                        ? 'border-primary-400 bg-primary-50 shadow-sm'
                        : 'border-gray-200 hover:border-primary-200'
                    )}
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', m.bg)}>
                      <m.icon className={cn('w-5 h-5', m.color)} />
                    </div>
                    <span className="font-medium text-secondary-500">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={invoiceInfo.needInvoice}
                  onChange={(e) => setInvoiceInfo((p) => ({ ...p, needInvoice: e.target.checked }))}
                  className="w-4 h-4 mt-1 rounded text-primary-600"
                />
                <div className="flex-1">
                  <p className="font-medium text-sm text-secondary-500">需要开具发票</p>
                  <p className="text-xs text-gray-500 mt-0.5">电子发票将发送至您的邮箱</p>
                </div>
              </label>
              {invoiceInfo.needInvoice && (
                <div className="mt-4 space-y-3 pl-7">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">发票抬头</label>
                    <input
                      type="text"
                      value={invoiceInfo.title}
                      onChange={(e) => setInvoiceInfo((p) => ({ ...p, title: e.target.value }))}
                      placeholder="请输入公司或个人名称"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">税号</label>
                    <input
                      type="text"
                      value={invoiceInfo.taxNo}
                      onChange={(e) => setInvoiceInfo((p) => ({ ...p, taxNo: e.target.value }))}
                      placeholder="请输入纳税人识别号"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">接收邮箱</label>
                    <input
                      type="email"
                      value={invoiceInfo.email}
                      onChange={(e) => setInvoiceInfo((p) => ({ ...p, email: e.target.value }))}
                      placeholder="用于接收电子发票"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary-400 focus:outline-none text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                fullWidth
                onClick={() => {
                  setPayModalOpen(false);
                  setCurrentBillingOrderId(null);
                }}
              >
                取消
              </Button>
              <Button
                variant="success"
                fullWidth
                size="lg"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={handlePay}
              >
                确认支付 {formatCurrency(currentCalc.totalAmount)}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
