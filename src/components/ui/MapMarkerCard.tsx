import { Occurrence } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from './CategoryBadge';
import { Check, MapPin } from 'lucide-react';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/hooks/use-toast';
import { ACHIEVEMENTS, toBadge } from '@/data/achievements';

interface MapMarkerCardProps {
  occurrence: Occurrence;
  onClick?: () => void;
}

export function MapMarkerCard({ occurrence, onClick }: MapMarkerCardProps) {
  const { updateOccurrence } = useOccurrencesStore();
  const { user, unlockBadge } = useAuthStore();
  const { toast } = useToast();

  const canValidate = occurrence.status !== 'resolvido';

  const handleValidate = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    updateOccurrence(occurrence.id, { status: 'resolvido' });
    try {
      if (user) {
        const def = ACHIEVEMENTS.find(a => a.id === 'first_validated');
        if (def) unlockBadge(toBadge(def, new Date()));
      }
    } catch {
    }

    toast({
      title: 'Validado',
      description: 'A ocorrência foi marcada como resolvida.',
    });
  };

  return (
    <Card 
      className="w-64 cursor-pointer hover:bg-accent/50 transition-colors animate-scale-in"
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex gap-3">
          {occurrence.images[0] && (
            <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
              <img
                src={occurrence.images[0]}
                alt={occurrence.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold text-foreground truncate">
                {occurrence.title}
              </h3>
            </div>
            
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              <span className="text-xs truncate">{occurrence.address}</span>
            </div>
            
            <StatusBadge status={occurrence.status} size="sm" />

            {canValidate && (
              <div className="mt-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 px-2"
                  onClick={handleValidate}
                >
                  <Check className="mr-1 h-3.5 w-3.5" />
                  Validar
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
