import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { MapMarkerCard } from '@/components/ui/MapMarkerCard';
import { useOccurrencesStore } from '@/stores/occurrencesStore';
import { Occurrence } from '@/types';
import { Plus, X } from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGeolocation } from '@/hooks/useGeolocation';

const USER_ICON = new L.DivIcon({
  className: '',
  html: `<div style="width:14px;height:14px;border-radius:9999px;background:#38bdf8;border:3px solid #0f172a;box-shadow:0 0 0 6px rgba(56,189,248,0.25)"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function statusColor(status: string) {
  switch (status) {
    case 'pendente':
      return '#f59e0b';
    case 'em_analise':
      return '#3b82f6';
    case 'resolvido':
      return '#22c55e';
    default:
      return '#6366f1';
  }
}

function occurrenceIcon(status: string) {
  const color = statusColor(status);
  return new L.DivIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:${color};border:3px solid white;box-shadow:0 8px 20px rgba(0,0,0,0.25)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  map.setView([lat, lng], map.getZoom(), { animate: true });
  return null;
}

export default function MapPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { occurrences } = useOccurrencesStore();
  const [selectedOccurrence, setSelectedOccurrence] = useState<Occurrence | null>(null);

  const geo = useGeolocation();

  const fallbackCenter = useMemo(() => {
    return { lat: 41.1579, lng: -8.6291 };
  }, []);

  const qpLat = searchParams.get('lat');
  const qpLng = searchParams.get('lng');
  const qpId = searchParams.get('id');

  const targetLat = qpLat ? Number(qpLat) : undefined;
  const targetLng = qpLng ? Number(qpLng) : undefined;
  const hasTarget = Number.isFinite(targetLat) && Number.isFinite(targetLng);
  const mapCenter = hasTarget
    ? { lat: targetLat as number, lng: targetLng as number }
    : geo.status === 'success'
      ? geo.position
      : fallbackCenter;

  useEffect(() => {
    if (!qpId) return;
    const occ = occurrences.find(o => o.id === qpId);
    if (occ) setSelectedOccurrence(occ);
  }, [qpId, occurrences]);
  const canShowUser = geo.status === 'success';

  return (
    <AppLayout showNotifications>
      <div className="relative h-[calc(100dvh-56px)] bg-secondary/30 overflow-hidden">
        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={15}
          className="absolute inset-0 z-0"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <RecenterMap lat={mapCenter.lat} lng={mapCenter.lng} />

          {canShowUser && (
            <Marker position={[geo.position.lat, geo.position.lng]} icon={USER_ICON}>
              <Popup>
                <div className="text-sm">
                  <div className="font-medium">Estás aqui</div>
                  {geo.status === 'success' && geo.position.accuracy ? (
                    <div className="text-xs text-muted-foreground">Precisão ~{Math.round(geo.position.accuracy)}m</div>
                  ) : null}
                </div>
              </Popup>
            </Marker>
          )}

          {occurrences
            .filter(o => Number.isFinite(o.coordinates?.lat) && Number.isFinite(o.coordinates?.lng))
            .map((occurrence) => (
              <Marker
                key={occurrence.id}
                position={[occurrence.coordinates.lat, occurrence.coordinates.lng]}
                icon={occurrenceIcon(occurrence.status)}
                eventHandlers={{
                  click: () => setSelectedOccurrence(occurrence),
                }}
              >
                <Popup>
                  <div className="w-[260px]">
                    <MapMarkerCard
                      occurrence={occurrence}
                      onClick={() => navigate(`/occurrence/${occurrence.id}`)}
                    />
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>

        
        {selectedOccurrence && (
          <div className="absolute bottom-24 left-4 right-4 z-30 animate-slide-up pointer-events-none">
            <div className="relative pointer-events-auto">
              <button
                onClick={() => setSelectedOccurrence(null)}
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center z-10"
              >
                <X className="w-4 h-4" />
              </button>
              <MapMarkerCard 
                occurrence={selectedOccurrence} 
                onClick={() => navigate(`/occurrence/${selectedOccurrence.id}`)}
              />
            </div>
          </div>
        )}

        
        <Button
          onClick={() => navigate('/report')}
          size="lg"
          className="absolute bottom-24 right-4 h-14 w-14 rounded-full shadow-lg z-20"
        >
          <Plus className="h-6 w-6" />
        </Button>

        
  <div className="absolute top-4 left-4 bg-background/90 backdrop-blur rounded-lg p-3 space-y-2 z-20 max-w-[170px]">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-warning" />
            <span className="text-muted-foreground">Pendente</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-info" />
            <span className="text-muted-foreground">Em Análise</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-success" />
            <span className="text-muted-foreground">Resolvido</span>
          </div>
        </div>

        {geo.status === 'error' && (
          <div className="absolute top-4 right-4 bg-background/90 backdrop-blur rounded-lg p-3 z-20 max-w-[220px]">
            <div className="text-xs text-muted-foreground">
              Não consegui obter a tua localização. A mostrar uma localização padrão.
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
