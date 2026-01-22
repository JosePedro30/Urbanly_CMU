import { OccurrenceCategory, OccurrenceStatus, categoryLabels, categoryColors, statusLabels, statusColors } from '@/types';
import { cn } from '@/lib/utils';

interface CategoryBadgeProps {
  category: OccurrenceCategory;
  size?: 'sm' | 'md';
}

export function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        categoryColors[category],
        'text-foreground',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
    >
      {categoryLabels[category]}
    </span>
  );
}

interface StatusBadgeProps {
  status: OccurrenceStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        statusColors[status],
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
