import { ReactNode, useEffect, useRef } from 'react';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { useToast } from '@/hooks/use-toast';
import { useSettingsStore } from '@/stores/settingsStore';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  showNotifications?: boolean;
  showLogo?: boolean;
  showNav?: boolean;
}

export function AppLayout({ 
  children, 
  title,
  showBack = false,
  showNotifications = false,
  showLogo = true,
  showNav = true 
}: AppLayoutProps) {
  const { toast } = useToast();
  const enableAchievementToasts = useSettingsStore(s => s.enableAchievementToasts);
  const latestUnreadId = useNotificationsStore((s) => s.items.find(i => !i.read)?.id);
  const latestUnread = useNotificationsStore((s) => s.items.find(i => !i.read));
  const shownRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enableAchievementToasts) return;
    if (!latestUnreadId || !latestUnread) return;
    if (latestUnread.type !== 'achievement') return;
    if (shownRef.current.has(latestUnreadId)) return;
    shownRef.current.add(latestUnreadId);

    toast({
      title: latestUnread.title,
      description: latestUnread.description,
    });
  }, [enableAchievementToasts, latestUnreadId, latestUnread, toast]);

  return (
    <div className="min-h-screen bg-background flex flex-col w-full max-w-md sm:max-w-lg mx-auto">
      <Header 
        title={title}
        showBack={showBack}
        showNotifications={showNotifications}
        showLogo={showLogo}
      />
      
      <main className={showNav ? 'flex-1 pb-24 safe-bottom' : 'flex-1'}>
        {children}
      </main>
      
      {showNav && <BottomNav />}
    </div>
  );
}
