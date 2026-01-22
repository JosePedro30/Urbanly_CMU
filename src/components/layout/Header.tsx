import { ArrowLeft, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { useSettingsStore } from '@/stores/settingsStore';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  showLogo?: boolean;
}

export function Header({ 
  title, 
  showBack = false, 
  showNotifications = false,
  showLogo = true 
}: HeaderProps) {
  const navigate = useNavigate();
  const unread = useNotificationsStore(s => s.unreadCount());
  const enableNotificationsBadge = useSettingsStore(s => s.enableNotificationsBadge);

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border safe-top">
      <div className="flex items-center justify-between h-14 px-4 max-w-md mx-auto">
        <div className="flex items-center gap-3">
          {showBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="h-9 w-9"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          
          {showLogo && !title && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">U</span>
              </div>
              <span className="text-xl font-bold text-foreground">Urbanly</span>
            </div>
          )}
          
          {title && (
            <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          )}
        </div>

        {showNotifications && (
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 relative"
            onClick={() => navigate('/notifications')}
          >
            <Bell className="h-5 w-5" />
            {enableNotificationsBadge && unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] leading-4 text-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Button>
        )}
      </div>
    </header>
  );
}
