import { Bell, Search, CalendarDays } from 'lucide-react';
import { formatDate } from '@/utils';

export const Header = ({ title, subtitle }: { title: string; subtitle?: string }) => {
  return (
    <header className="bg-white border-b border-gray-100 px-8 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-secondary-500">{title}</h2>
          {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100">
            <CalendarDays className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium text-secondary-500">
              {formatDate(new Date(), 'YYYY年MM月DD日')}
            </span>
          </div>

          <div className="relative">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100 w-64">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索宠物、订单..."
                className="bg-transparent border-none outline-none text-sm flex-1 placeholder:text-gray-400"
              />
            </div>
          </div>

          <button className="relative w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center hover:bg-gray-100 transition-colors">
            <Bell className="w-5 h-5 text-secondary-500" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-danger-500 rounded-full animate-pulse-soft"></span>
          </button>
        </div>
      </div>
    </header>
  );
};
