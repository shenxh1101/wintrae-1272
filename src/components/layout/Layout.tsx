import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

const pageTitles: Record<string, { title: string; subtitle?: string }> = {
  '/': { title: '今日看板', subtitle: '今日任务概览与房间状态' },
  '/orders': { title: '寄养订单', subtitle: '管理所有寄养订单' },
  '/orders/new': { title: '新建订单', subtitle: '创建新的寄养订单' },
  '/pets': { title: '宠物档案', subtitle: '宠物信息与主人联系方式' },
  '/pets/new': { title: '新建宠物档案', subtitle: '登记新宠物信息' },
  '/tasks': { title: '服务任务', subtitle: '任务看板与进度管理' },
  '/billing': { title: '结算中心', subtitle: '费用计算与结算管理' },
};

export const Layout = () => {
  const location = useLocation();
  const path = location.pathname;
  
  let pageInfo = pageTitles[path];
  if (!pageInfo) {
    if (path.startsWith('/orders/')) {
      pageInfo = { title: '订单详情', subtitle: '查看订单详细信息' };
    } else if (path.startsWith('/pets/')) {
      pageInfo = { title: '宠物详情', subtitle: '查看宠物详细档案' };
    } else if (path.startsWith('/billing/')) {
      pageInfo = { title: '结算详情', subtitle: '查看结算信息' };
    } else {
      pageInfo = { title: '萌宠之家管理系统', subtitle: '' };
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen">
        <Header title={pageInfo.title} subtitle={pageInfo.subtitle} />
        <main className="flex-1 p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
