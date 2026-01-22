import { useEffect, useState } from 'react';

export type GeoPosition = {
  lat: number;
  lng: number;
  accuracy?: number;
};

type GeoState =
  | { status: 'idle'; position: null; error: null }
  | { status: 'loading'; position: null; error: null }
  | { status: 'success'; position: GeoPosition; error: null }
  | { status: 'error'; position: null; error: string };

export function useGeolocation(options?: PositionOptions) {
  const [state, setState] = useState<GeoState>({
    status: 'idle',
    position: null,
    error: null,
  });

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'error', position: null, error: 'Geolocalização não suportada neste browser.' });
      return;
    }

    setState({ status: 'loading', position: null, error: null });

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setState({
          status: 'success',
          position: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          },
          error: null,
        });
      },
      (err) => {
        setState({ status: 'error', position: null, error: err.message || 'Não foi possível obter localização.' });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10_000,
        timeout: 10_000,
        ...options,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [options]);

  return state;
}
