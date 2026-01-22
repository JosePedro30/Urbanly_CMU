import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useSettingsStore } from '@/stores/settingsStore';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { useToast } from '@/hooks/use-toast';
import { Bell, MapPin, RotateCcw, Sparkles } from 'lucide-react';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const enableAchievementToasts = useSettingsStore(s => s.enableAchievementToasts);
  const enableNotificationsBadge = useSettingsStore(s => s.enableNotificationsBadge);
  const defaultMapToMyLocation = useSettingsStore(s => s.defaultMapToMyLocation);

  const setEnableAchievementToasts = useSettingsStore(s => s.setEnableAchievementToasts);
  const setEnableNotificationsBadge = useSettingsStore(s => s.setEnableNotificationsBadge);
  const setDefaultMapToMyLocation = useSettingsStore(s => s.setDefaultMapToMyLocation);
  const reset = useSettingsStore(s => s.reset);

  const clearNotifications = useNotificationsStore(s => s.clear);

  const handleReset = () => {
    reset();
    toast({ title: 'Definições repostas', description: 'Voltei aos valores padrão.' });
  };

  return (
    <AppLayout title="Definições" showBack showLogo={false} showNav={false} showNotifications>
      <div className="p-4 space-y-4">
        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-foreground">Conquistas</div>
                <div className="text-sm text-muted-foreground">Controla os popups quando desbloqueias conquistas.</div>
              </div>
              <Switch
                checked={enableAchievementToasts}
                onCheckedChange={setEnableAchievementToasts}
              />
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-foreground">Ícone de notificações</div>
                <div className="text-sm text-muted-foreground">Mostra o contador no sino.</div>
              </div>
              <Switch
                checked={enableNotificationsBadge}
                onCheckedChange={setEnableNotificationsBadge}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-foreground">Mapa</div>
                <div className="text-sm text-muted-foreground">Abrir sempre centrado na tua localização (quando disponível).</div>
              </div>
              <Switch
                checked={defaultMapToMyLocation}
                onCheckedChange={setDefaultMapToMyLocation}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="text-sm font-semibold text-foreground">Gestão</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  clearNotifications();
                  toast({ title: 'Notificações limpas' });
                }}
              >
                <Bell className="h-4 w-4 mr-2" />
                Limpar notificações
              </Button>

              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4 mr-2" />
                Repor definições
              </Button>
            </div>
            <div className="text-xs text-muted-foreground">
              Estas opções são guardadas no teu dispositivo.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2">
            <div className="text-sm font-semibold text-foreground">Conta</div>
            <div className="text-sm text-muted-foreground">
              Podes editar nome, foto e password no teu perfil.
            </div>
            <div>
              <Button variant="secondary" onClick={() => navigate('/profile')}>
                Ir ao perfil
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
