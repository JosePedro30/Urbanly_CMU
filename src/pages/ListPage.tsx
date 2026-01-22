import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { OccurrenceCard } from '@/components/ui/OccurrenceCard';
import { Button } from '@/components/ui/button';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { OccurrenceCategory, OccurrenceStatus, categoryLabels, statusLabels } from '@/types';
import { Filter, X } from 'lucide-react';

type FilterType = 'all' | OccurrenceCategory | OccurrenceStatus;

const filterOptions: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'em_analise', label: 'Em Análise' },
  { value: 'resolvido', label: 'Resolvido' },
  { value: 'buraco', label: 'Buraco' },
  { value: 'iluminacao', label: 'Iluminação' },
  { value: 'lixo', label: 'Lixo' },
  { value: 'graffiti', label: 'Graffiti' },
];

export default function ListPage() {
  const { occurrences } = useOccurrencesStore();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredOccurrences = occurrences.filter((occurrence) => {
    if (activeFilter === 'all') return true;
    return occurrence.category === activeFilter || occurrence.status === activeFilter;
  });
  const sortedOccurrences = [...filteredOccurrences].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <AppLayout showNotifications>
      <div className="p-4 space-y-4">
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground">Ocorrências</h1>
            <p className="text-sm text-muted-foreground">
              {sortedOccurrences.length} {sortedOccurrences.length === 1 ? 'resultado' : 'resultados'}
            </p>
          </div>
          
          <Button
            variant={showFilters ? 'default' : 'outline'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
        </div>

        
        {showFilters && (
          <div className="flex flex-wrap gap-2 animate-fade-in">
            {filterOptions.map((option) => (
              <Button
                key={option.value}
                variant={activeFilter === option.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(option.value)}
                className="text-xs"
              >
                {option.label}
                {activeFilter === option.value && option.value !== 'all' && (
                  <X className="h-3 w-3 ml-1" />
                )}
              </Button>
            ))}
          </div>
        )}

        
        {activeFilter !== 'all' && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Filtro ativo:</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setActiveFilter('all')}
              className="text-xs"
            >
              {filterOptions.find(f => f.value === activeFilter)?.label}
              <X className="h-3 w-3 ml-1" />
            </Button>
          </div>
        )}

        
        <div className="space-y-3">
          {sortedOccurrences.length > 0 ? (
            sortedOccurrences.map((occurrence) => (
              <OccurrenceCard key={occurrence.id} occurrence={occurrence} />
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Nenhuma ocorrência encontrada
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Experimenta alterar os filtros
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
