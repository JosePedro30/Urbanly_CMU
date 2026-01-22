import { Occurrence } from '@/types';
import { CategoryBadge, StatusBadge } from './CategoryBadge';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Calendar } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';

interface OccurrenceCardProps {
  occurrence: Occurrence;
  compact?: boolean;
}

export function OccurrenceCard({ occurrence, compact = false }: OccurrenceCardProps) {
  const navigate = useNavigate();
  
  const timeAgo = formatDistanceToNow(new Date(occurrence.createdAt), {
    addSuffix: true,
    locale: pt,
  });

  return (
    <Card 
      className="overflow-hidden cursor-pointer hover:bg-accent/50 transition-colors animate-fade-in"
      onClick={() => navigate(`/occurrence/${occurrence.id}`)}
    >
      <CardContent className={compact ? 'p-3' : 'p-4'}>
        <div className="flex gap-3">
          {occurrence.images[0] && (
            <div className={cn(
              'rounded-lg overflow-hidden flex-shrink-0 bg-muted',
              compact ? 'w-16 h-16' : 'w-20 h-20'
            )}>
              <img
                src={occurrence.images[0]}
                alt={occurrence.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className={cn(
                'font-semibold text-foreground truncate',
                compact ? 'text-sm' : 'text-base'
              )}>
                {occurrence.title}
              </h3>
              <StatusBadge status={occurrence.status} size="sm" />
            </div>
            
            <div className="flex items-center gap-1 text-muted-foreground mb-2">
              <MapPin className="h-3 w-3 flex-shrink-0" />
              <span className="text-xs truncate">{occurrence.address}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <CategoryBadge category={occurrence.category} size="sm" />
              <div className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span className="text-xs">{timeAgo}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
