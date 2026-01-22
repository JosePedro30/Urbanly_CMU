import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const items = useNotificationsStore(s => s.items);
  const markAllRead = useNotificationsStore(s => s.markAllRead);
  const clear = useNotificationsStore(s => s.clear);

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  return (
    <AppLayout title="Notificações" showBack showLogo={false} showNav={false}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => clear()}
            disabled={items.length === 0}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Limpar
          </Button>
        </div>

        <div className="space-y-3">
          {items.length > 0 ? (
            items.map((n) => (
              <Card key={n.id} className={n.read ? 'opacity-80' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-xl">
                      {n.icon ?? '🔔'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground">{n.title}</div>
                      {n.description ? (
                        <div className="text-sm text-muted-foreground mt-1">{n.description}</div>
                      ) : null}
                      <div className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true, locale: pt })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Sem notificações</p>
              <p className="text-sm text-muted-foreground mt-1">Quando desbloqueares conquistas, elas aparecem aqui.</p>
              <div className="mt-4">
                <Button onClick={() => navigate('/profile')}>Voltar ao perfil</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
