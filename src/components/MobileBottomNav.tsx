import React from 'react';
import { Home, Tag, Gavel, MapPin, Video } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  liquidationBadgeCount?: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  liquidationBadgeCount = 0,
}) => {
  const navItems = [
    {
      id: 'home',
      label: 'Trang chủ',
      icon: Home,
      isActive: activeTab === 'home' || activeTab === 'sale' || activeTab === 'rent' || activeTab === 'projects',
      activeColor: 'text-orange-600',
      indicatorColor: 'bg-orange-600',
    },
    {
      id: 'liquidation',
      label: 'Thanh lý',
      icon: Tag,
      isActive: activeTab === 'liquidation',
      activeColor: 'text-rose-600',
      indicatorColor: 'bg-rose-600',
      badge: liquidationBadgeCount > 0 ? liquidationBadgeCount : undefined,
    },
    {
      id: 'auction',
      label: 'Đấu giá',
      icon: Gavel,
      isActive: activeTab === 'auction',
      activeColor: 'text-amber-600',
      indicatorColor: 'bg-amber-600',
    },
    {
      id: 'map',
      label: 'Bản đồ',
      icon: MapPin,
      isActive: activeTab === 'map',
      activeColor: 'text-orange-600',
      indicatorColor: 'bg-orange-600',
    },
    {
      id: 'videos',
      label: 'Video',
      icon: Video,
      isActive: activeTab === 'videos',
      activeColor: 'text-red-600',
      indicatorColor: 'bg-red-600',
    },
  ];

  return (
    <nav
      aria-label="Điều hướng nhanh trên di động"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-6px_24px_rgba(15,23,42,0.06)] pb-safe"
    >
      <div className="grid grid-cols-5 items-center h-14 max-w-xl mx-auto px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 px-1 rounded-xl transition-colors active:scale-95 cursor-pointer ${
                item.isActive ? item.activeColor : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0.5 w-6 h-0.5 rounded-full ${item.indicatorColor}`}
                />
              )}
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={item.isActive ? 2.4 : 1.9} />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center leading-none tabular-nums">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] leading-tight mt-0.5 whitespace-nowrap tracking-tight ${
                  item.isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
