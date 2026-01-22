import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuthStore } from '@/stores/authStore';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { computeAchievements } from '@/data/achievements';
import { ArrowLeft, Lock } from 'lucide-react';

export default function AchievementsPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { occurrences } = useOccurrencesStore();

  const myOccurrences = useMemo(() => {
    if (!user) return [];
    return occurrences.filter(o => o.userId === user.id);
  }, [occurrences, user]);

  const achievements = useMemo(() => {
    return computeAchievements({ userBadges: user?.badges ?? [], myOccurrences });
  }, [myOccurrences, user?.badges]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <AppLayout title="Conquistas" showBack showLogo={false} showNav={false}>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Conquistas</h1>
            <p className="text-sm text-muted-foreground">
              {unlockedCount}/{achievements.length} desbloqueadas
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {achievements.map((a) => {
            const value = a.progress ? (a.progress.current / a.progress.target) * 100 : a.unlocked ? 100 : 0;

            return (
              <Card key={a.definition.id} className={a.unlocked ? '' : 'opacity-70'}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${a.unlocked ? 'bg-primary/10' : 'bg-muted'}`}>
                      {a.definition.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-foreground truncate">{a.definition.name}</div>
                        {a.unlocked ? null : <Lock className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">{a.definition.description}</div>

                      {a.progress ? (
                        <div className="mt-3 space-y-1">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>Progresso</span>
                            <span>
                              {a.progress.current}/{a.progress.target}
                            </span>
                          </div>
                          <Progress value={value} />
                        </div>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
