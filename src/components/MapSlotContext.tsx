import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';
import { MapSlotContext, useMapSlotContext } from '../context/mapSlotState';

function createHostElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.style.width = '100%';
  el.style.height = '100%';
  el.style.position = 'relative';
  el.style.backgroundColor = '#f3f4f6';
  return el;
}

export const MapSlotProvider: React.FC<{
  mapRef: React.MutableRefObject<MapLibreMap | null>;
  children: React.ReactNode;
}> = ({ mapRef, children }) => {
  const [hostElement] = useState<HTMLDivElement>(() => createHostElement());
  const value = useMemo(() => ({ hostElement, mapRef }), [hostElement, mapRef]);

  return <MapSlotContext.Provider value={value}>{children}</MapSlotContext.Provider>;
};

export const MapSlot: React.FC<{ grayscale?: boolean; className?: string }> = ({
  grayscale = false,
  className = '',
}) => {
  const { hostElement, mapRef } = useMapSlotContext();
  const slotRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    if (hostElement.parentElement !== slot) {
      slot.appendChild(hostElement);
    }
    mapRef.current?.resize();
  }, [hostElement, mapRef]);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    const observer = new ResizeObserver(() => {
      mapRef.current?.resize();
    });
    observer.observe(slot);

    return () => {
      observer.disconnect();
    };
  }, [mapRef]);

  return (
    <div
      ref={slotRef}
      data-map-grayscale={grayscale ? 'true' : undefined}
      className={`w-full h-full relative ${className}`}
      style={{ filter: grayscale ? 'grayscale(100%) contrast(1.15)' : undefined }}
    />
  );
};
