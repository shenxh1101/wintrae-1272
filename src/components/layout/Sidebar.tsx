import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  PawPrint,
  ListTodo,
  Receipt,
  PawPrintIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: '今日看板', icon: LayoutDashboard },
  { to: '/orders', label: '寄养订单', icon: ClipboardList },
  { to: '/pets', label: '宠物档案', icon: PawPrint },
  { to: '/tasks', label: '服务任务', icon: ListTodo },
  { to: '/billing', label: '结算中心', icon: Receipt },
];

export const Sidebar = () => {
  return (
    <aside className="w-60 bg-secondary-500 min-h-screen flex flex-col shadow-card">
      <div className="px-6 py-5 border-b border-secondary-600/30 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-card">
          <PawPrintIcon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">萌宠之家</h1>
          <p className="text-secondary-200 text-xs">Pet Care Admin</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-white text-secondary-500 shadow-card'
                  : 'text-secondary-100 hover:bg-secondary-400/50 hover:text-white'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-secondary-600/30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
            小
          </div>
          <div>
            <p className="text-white text-sm font-medium">店员小王</p>
            <p className="text-secondary-200 text-xs">在线值班</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
