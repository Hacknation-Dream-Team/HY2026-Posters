import { createContext, useContext } from 'react';
import type React from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

export interface MapSlotContextValue {
  hostElement: HTMLDivElement;
  mapRef: React.MutableRefObject<MapLibreMap | null>;
}

export const MapSlotContext = createContext<MapSlotContextValue | null>(null);

export function useMapSlotContext(): MapSlotContextValue {
  const ctx = useContext(MapSlotContext);
  if (!ctx) {
    throw new Error('useMapSlotContext must be used inside MapSlotProvider');
  }
  return ctx;
}
