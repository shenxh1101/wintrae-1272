import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Owner,
  Pet,
  Room,
  Order,
  ServiceTask,
  Billing,
  Message,
  Photo,
  TaskType,
  TaskStatus,
} from '@/types';
import {
  mockOwners,
  mockPets,
  mockRooms,
  mockOrders,
  mockTasks,
  mockBillings,
  mockMessages,
  mockPhotos,
} from '@/data/mockData';
import { generateId, calculateDays } from '@/utils';
import { ROOM_TYPE_PRICE } from '@/types';

interface AppState {
  owners: Owner[];
  pets: Pet[];
  rooms: Room[];
  orders: Order[];
  tasks: ServiceTask[];
  billings: Billing[];
  messages: Message[];
  photos: Photo[];

  addOwner: (owner: Omit<Owner, 'id' | 'createdAt'>) => Owner;
  addPet: (pet: Omit<Pet, 'id' | 'createdAt'>) => Pet;
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus, notes?: string) => void;
  addTaskNote: (taskId: string, notes: string, isAbnormal?: boolean) => void;
  addTaskAbnormalNote: (taskId: string, abnormalNote: string) => void;
  updateRoomStatus: (roomId: string, status: Room['status']) => void;
  setRoomCleaned: (roomId: string, cleaned: boolean) => void;
  createBilling: (orderId: string) => Billing;
  payBilling: (billingId: string, paymentMethod: Billing['paymentMethod']) => void;
  addMessage: (orderId: string, direction: Message['direction'], content: string) => void;
  addPhoto: (orderId: string, url: string, caption?: string, taskId?: string) => Photo;
  createDailyTasks: (orderId: string) => void;
  checkInOrder: (orderId: string) => void;
  completeCheckoutAndClean: (orderId: string) => void;
  getPetById: (petId: string) => Pet | undefined;
  getOwnerById: (ownerId: string) => Owner | undefined;
  getRoomById: (roomId: string) => Room | undefined;
  getOrderById: (orderId: string) => Order | undefined;
  getTasksByOrder: (orderId: string) => ServiceTask[];
  getMessagesByOrder: (orderId: string) => Message[];
  getPhotosByOrder: (orderId: string) => Photo[];
  getTodayTasks: () => ServiceTask[];
  getTasksByType: (type: TaskType) => ServiceTask[];
  calculateBilling: (orderId: string) => {
    roomFee: number;
    bathFee: number;
    pickupFee: number;
    dropoffFee: number;
    deposit: number;
    totalAmount: number;
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      owners: mockOwners,
      pets: mockPets,
      rooms: mockRooms,
      orders: mockOrders,
      tasks: mockTasks,
      billings: mockBillings,
      messages: mockMessages,
      photos: mockPhotos,

      addOwner: (owner) => {
        const newOwner: Owner = {
          ...owner,
          id: generateId('owner'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ owners: [...state.owners, newOwner] }));
        return newOwner;
      },

      addPet: (pet) => {
        const newPet: Pet = {
          ...pet,
          id: generateId('pet'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ pets: [...state.pets, newPet] }));
        return newPet;
      },

      addOrder: (order) => {
        const newOrder: Order = {
          ...order,
          id: generateId('order'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          orders: [...state.orders, newOrder],
        }));
        return newOrder;
      },

      checkInOrder: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status: 'checked-in' as const } : o
          ),
          rooms: state.rooms.map((r) =>
            r.id === order.roomId ? { ...r, status: 'occupied' as const } : r
          ),
        }));
        get().createDailyTasks(orderId);
      },

      completeCheckoutAndClean: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status: 'completed' as const } : o
          ),
          rooms: state.rooms.map((r) =>
            r.id === order.roomId
              ? { ...r, status: 'cleaning' as const, cleaned: false }
              : r
          ),
        }));
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => {
          const order = state.orders.find((o) => o.id === orderId);
          let rooms = state.rooms;
          if (order && (status === 'completed' || status === 'cancelled')) {
            rooms = state.rooms.map((r) =>
              r.id === order.roomId ? { ...r, status: 'cleaning' as const, cleaned: false } : r
            );
          }
          if (order && status === 'checked-in') {
            rooms = state.rooms.map((r) =>
              r.id === order.roomId ? { ...r, status: 'occupied' as const } : r
            );
          }
          return {
            orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
            rooms,
          };
        });
      },

      updateTaskStatus: (taskId, status, notes) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status,
                  completedAt: status === 'completed' ? new Date().toISOString() : undefined,
                  notes: notes || t.notes,
                }
              : t
          ),
        }));
      },

      addTaskNote: (taskId, notes, isAbnormal = false) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  notes: isAbnormal ? t.notes : notes,
                  abnormalNote: isAbnormal ? notes : t.abnormalNote,
                }
              : t
          ),
        }));
      },

      addTaskAbnormalNote: (taskId, abnormalNote) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, abnormalNote } : t
          ),
        }));
      },

      updateRoomStatus: (roomId, status) => {
        set((state) => ({
          rooms: state.rooms.map((r) => (r.id === roomId ? { ...r, status } : r)),
        }));
      },

      setRoomCleaned: (roomId, cleaned) => {
        set((state) => ({
          rooms: state.rooms.map((r) =>
            r.id === roomId
              ? { ...r, cleaned, status: cleaned ? 'available' : r.status }
              : r
          ),
        }));
      },

      createBilling: (orderId) => {
        const calculation = get().calculateBilling(orderId);
        const billing: Billing = {
          id: generateId('billing'),
          orderId,
          ...calculation,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ billings: [...state.billings, billing] }));
        return billing;
      },

      payBilling: (billingId, paymentMethod) => {
        const billing = get().billings.find((b) => b.id === billingId);
        if (!billing) return;
        set((state) => ({
          billings: state.billings.map((b) =>
            b.id === billingId
              ? { ...b, status: 'paid', paymentMethod, paidAt: new Date().toISOString() }
              : b
          ),
        }));
        get().completeCheckoutAndClean(billing.orderId);
      },

      addMessage: (orderId, direction, content) => {
        const message: Message = {
          id: generateId('msg'),
          orderId,
          direction,
          content,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ messages: [...state.messages, message] }));
      },

      addPhoto: (orderId, url, caption, taskId) => {
        const photo: Photo = {
          id: generateId('photo'),
          orderId,
          url,
          caption,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          photos: [...state.photos, photo],
          tasks: taskId
            ? state.tasks.map((t) =>
                t.id === taskId ? { ...t, photoUrl: url } : t
              )
            : state.tasks,
        }));
        return photo;
      },

      createDailyTasks: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        const existingTasks = get().tasks.filter((t) => t.orderId === orderId);
        const existingTaskTypes = existingTasks.map((t) => t.type);
        const tasks: ServiceTask[] = [];
        const today = new Date().toDateString();

        const addDailyTask = (type: TaskType, hour: number, minute = 0) => {
          const scheduled = new Date();
          scheduled.setHours(hour, minute, 0, 0);
          tasks.push({
            id: generateId('task'),
            orderId,
            type,
            status: 'pending',
            scheduledAt: scheduled.toISOString(),
          });
        };

        if (new Date(order.checkIn).toDateString() === today && !existingTaskTypes.includes('checkin')) {
          tasks.push({
            id: generateId('task'),
            orderId,
            type: 'checkin',
            status: 'pending',
            scheduledAt: order.checkIn,
          });
        }

        if (!existingTaskTypes.includes('feeding')) addDailyTask('feeding', 8, 0);
        if (!existingTaskTypes.includes('walking')) addDailyTask('walking', 7, 0);
        if (!existingTaskTypes.includes('walking') || existingTasks.filter(t => t.type === 'walking').length < 2) {
          if (existingTasks.filter(t => t.type === 'walking').length < 2) {
            addDailyTask('walking', 19, 0);
          }
        }
        const feedingCount = existingTasks.filter(t => t.type === 'feeding').length;
        if (feedingCount < 2) addDailyTask('feeding', 18, 0);
        if (!existingTaskTypes.includes('photo')) addDailyTask('photo', 15, 0);

        if (new Date(order.checkOut).toDateString() === today && !existingTaskTypes.includes('checkout')) {
          tasks.push({
            id: generateId('task'),
            orderId,
            type: 'checkout',
            status: 'pending',
            scheduledAt: order.checkOut,
          });
          if (order.needBath && !existingTaskTypes.includes('bath')) {
            const bathTime = new Date(order.checkOut);
            bathTime.setHours(bathTime.getHours() - 3);
            tasks.push({
              id: generateId('task'),
              orderId,
              type: 'bath',
              status: 'pending',
              scheduledAt: bathTime.toISOString(),
            });
          }
        }

        set((state) => ({ tasks: [...state.tasks, ...tasks] }));
      },

      getPetById: (petId) => get().pets.find((p) => p.id === petId),
      getOwnerById: (ownerId) => get().owners.find((o) => o.id === ownerId),
      getRoomById: (roomId) => get().rooms.find((r) => r.id === roomId),
      getOrderById: (orderId) => get().orders.find((o) => o.id === orderId),
      getTasksByOrder: (orderId) => get().tasks.filter((t) => t.orderId === orderId),
      getMessagesByOrder: (orderId) =>
        get()
          .messages.filter((m) => m.orderId === orderId)
          .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      getPhotosByOrder: (orderId) =>
        get()
          .photos.filter((p) => p.orderId === orderId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),

      getTodayTasks: () => {
        const today = new Date().toDateString();
        return get().tasks.filter((t) => new Date(t.scheduledAt).toDateString() === today);
      },

      getTasksByType: (type) => {
        const today = new Date().toDateString();
        return get().tasks.filter(
          (t) => t.type === type && new Date(t.scheduledAt).toDateString() === today
        );
      },

      calculateBilling: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) {
          return { roomFee: 0, bathFee: 0, pickupFee: 0, dropoffFee: 0, deposit: 0, totalAmount: 0 };
        }
        const days = calculateDays(order.checkIn, order.checkOut);
        const roomFee = days * ROOM_TYPE_PRICE[order.roomType];
        const bathFee = order.needBath ? 128 : 0;
        const pickupFee = order.needPickup ? 68 : 0;
        const dropoffFee = order.needDropoff ? 68 : 0;
        const subtotal = roomFee + bathFee + pickupFee + dropoffFee;
        const totalAmount = subtotal - order.deposit;

        return {
          roomFee,
          bathFee,
          pickupFee,
          dropoffFee,
          deposit: order.deposit,
          totalAmount: Math.max(totalAmount, 0),
        };
      },
    }),
    {
      name: 'pet-care-admin-storage',
      partialize: (state) => ({
        owners: state.owners,
        pets: state.pets,
        rooms: state.rooms,
        orders: state.orders,
        tasks: state.tasks,
        billings: state.billings,
        messages: state.messages,
        photos: state.photos,
      }),
    }
  )
);
