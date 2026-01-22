import { Link, useLocation } from 'react-router-dom';
import { Map, Plus, List, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/map', icon: Map, label: 'Mapa' },
  { path: '/report', icon: Plus, label: 'Reportar' },
  { path: '/list', icon: List, label: 'Lista' },
  { path: '/profile', icon: User, label: 'Perfil' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-nav border-t border-border safe-bottom z-50">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center justify-center gap-1 px-4 py-2 transition-colors',
                isActive ? 'text-nav-active' : 'text-nav-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn('h-6 w-6', path === '/report' && 'h-7 w-7')} />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
