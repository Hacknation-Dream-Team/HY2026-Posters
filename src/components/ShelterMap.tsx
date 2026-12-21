import React, { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { MapViewState, NearestShelter, PushpinState } from '../types/poster';
import type { LoadedShelterDatabase } from '../services/shelterService';
import { useMapSlotContext } from '../context/mapSlotState';

const base = import.meta.env.BASE_URL || './';
maplibregl.setWorkerUrl(`${base}maplibre/maplibre-gl-worker.mjs`);

interface PersistentShelterMapProps {
  shelterDb: LoadedShelterDatabase | null;
  pushpin: PushpinState | null;
  nearestShelters: NearestShelter[];
  viewStateRef: React.MutableRefObject<MapViewState>;
  flyTarget: { lat: number; lng: number; zoom?: number; seq: number } | null;
  onPlacePin: (lat: number, lng: number) => void;
}

const FALLBACK_RASTER_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'osm-tiles': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'osm-tiles-layer',
      type: 'raster',
      source: 'osm-tiles',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const CIVIL_DEFENSE_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="22" fill="#f97316" stroke="#000000" stroke-width="3"/>
    <polygon points="24,10 38,36 10,36" fill="#2563eb"/>
  </svg>
`;

function svgToImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

function createPushpinElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'custom-user-pushpin';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.alignItems = 'center';
  el.style.pointerEvents = 'none';
  el.style.userSelect = 'none';
  el.innerHTML = `
    <div style="
      background-color: #0f172a;
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.05em;
      padding: 2px 8px;
      border-radius: 9999px;
      border: 2px solid #ef4444;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4);
      white-space: nowrap;
      margin-bottom: 2px;
      text-transform: uppercase;
    ">Tu jesteś</div>
    <svg width="34" height="46" viewBox="0 0 34 46" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 6px rgba(0,0,0,0.45));">
      <path d="M17 0C7.611 0 0 7.611 0 17C0 29.75 17 46 17 46C17 46 34 29.75 34 17C34 7.611 26.389 0 17 0Z" fill="#dc2626"/>
      <path d="M17 1C8.163 1 1 8.163 1 17C1 28.9 16.5 44.5 17 45C17.5 44.5 33 28.9 33 17C33 8.163 25.837 1 17 1Z" stroke="#ffffff" stroke-width="2"/>
      <circle cx="17" cy="17" r="6" fill="#ffffff"/>
      <circle cx="17" cy="17" r="3" fill="#dc2626"/>
    </svg>
  `;
  return el;
}

function createBadgeElement(index: number): HTMLDivElement {
  const el = document.createElement('div');
  el.style.pointerEvents = 'none';
  el.style.userSelect = 'none';
  el.innerHTML = `
    <div style="
      background: #1e3a8a;
      color: #ffffff;
      font-size: 11px;
      font-weight: 900;
      width: 20px;
      height: 20px;
      border-radius: 9999px;
      border: 2px solid #ffffff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    ">${index}</div>
  `;
  return el;
}

/**
 * Keeps a single MapLibre WebGL instance mounted across template changes
 * so switching templates is instantaneous without re-fetching tiles.
 */
export const PersistentShelterMap: React.FC<PersistentShelterMapProps> = ({
  shelterDb,
  pushpin,
  nearestShelters,
  viewStateRef,
  flyTarget,
  onPlacePin,
}) => {
  const { hostElement, mapRef } = useMapSlotContext();
  const styleReadyRef = useRef(false);
  const fallbackAttemptRef = useRef(0);
  const pushpinMarkerRef = useRef<maplibregl.Marker | null>(null);
  const nearestMarkersRef = useRef<maplibregl.Marker[]>([]);
  const onPlacePinRef = useRef(onPlacePin);
  const shelterDbRef = useRef(shelterDb);

  useEffect(() => {
    onPlacePinRef.current = onPlacePin;
  }, [onPlacePin]);

  useEffect(() => {
    shelterDbRef.current = shelterDb;
  }, [shelterDb]);

  const attachShelterLayer = async (map: MapLibreMap, db: LoadedShelterDatabase) => {
    try {
      if (!map.hasImage('civil-defense-icon')) {
        const imgEl = await svgToImage(CIVIL_DEFENSE_SVG);
        if (!map.hasImage('civil-defense-icon')) {
          map.addImage('civil-defense-icon', imgEl);
        }
      }

      const existingSource = map.getSource('schrony-local') as maplibregl.GeoJSONSource | undefined;
      if (existingSource) {
        existingSource.setData(db.geojson as unknown as Parameters<maplibregl.GeoJSONSource['setData']>[0]);
      } else {
        map.addSource('schrony-local', {
          type: 'geojson',
          data: db.geojson as unknown as Parameters<maplibregl.GeoJSONSource['setData']>[0],
          cluster: true,
          clusterMaxZoom: 12,
          clusterRadius: 32,
        });
      }

      if (!map.getLayer('clusters')) {
        map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'schrony-local',
          filter: ['has', 'point_count'],
          maxzoom: 13,
          paint: {
            'circle-color': '#f97316',
            'circle-radius': ['step', ['get', 'point_count'], 12, 50, 15, 300, 19],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
            'circle-opacity': 0.85,
          },
        });
      }

      if (!map.getLayer('cluster-count')) {
        map.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'schrony-local',
          filter: ['has', 'point_count'],
          maxzoom: 13,
          layout: {
            'text-field': '{point_count_abbreviated}',
            'text-size': 10,
          },
          paint: {
            'text-color': '#ffffff',
          },
        });
      }

      if (!map.getLayer('unclustered-point')) {
        map.addLayer({
          id: 'unclustered-point',
          type: 'symbol',
          source: 'schrony-local',
          filter: ['!', ['has', 'point_count']],
          layout: {
            'icon-image': 'civil-defense-icon',
            'icon-size': 0.72,
            'icon-allow-overlap': true,
          },
        });
      }
    } catch (err) {
      console.error('Błąd dodawania warstwy schronów na mapę:', err);
    }
  };

  useEffect(() => {
    const primaryStyleUrl = `${import.meta.env.BASE_URL || './'}style.json`;
    const initialView = viewStateRef.current;

    const map = new maplibregl.Map({
      container: hostElement,
      style: primaryStyleUrl,
      center: initialView.center,
      zoom: initialView.zoom,
      dragRotate: false,
      attributionControl: false,
      canvasContextAttributes: { preserveDrawingBuffer: true },
    });

    mapRef.current = map;
    styleReadyRef.current = false;
    fallbackAttemptRef.current = 0;

    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: '© OpenStreetMap contributors',
      })
    );

    const handleStyleLoad = () => {
      styleReadyRef.current = true;
      map.resize();
      if (shelterDbRef.current) {
        void attachShelterLayer(map, shelterDbRef.current);
      }
    };

    map.on('style.load', handleStyleLoad);
    map.on('load', handleStyleLoad);

    map.on('moveend', () => {
      const center = map.getCenter();
      viewStateRef.current = {
        center: [center.lng, center.lat],
        zoom: map.getZoom(),
      };
    });

    map.on('error', (e: { error?: { message?: string } }) => {
      const msg = e?.error?.message || '';
      if (
        fallbackAttemptRef.current === 0 &&
        (msg.includes('style.json') || msg.includes('maptiler') || msg.includes('Failed to fetch'))
      ) {
        fallbackAttemptRef.current = 1;
        console.warn('Przełączanie stylu mapy na OpenFreeMap Liberty fallback...');
        map.setStyle('https://tiles.openfreemap.org/styles/liberty');
      } else if (fallbackAttemptRef.current === 1 && msg.includes('openfreemap')) {
        fallbackAttemptRef.current = 2;
        console.warn('Przełączanie stylu mapy na raster OSM fallback...');
        map.setStyle(FALLBACK_RASTER_STYLE);
      }
    });

    let clusterClicked = false;
    map.on('click', 'clusters', (e: maplibregl.MapLayerMouseEvent) => {
      clusterClicked = true;
      setTimeout(() => {
        clusterClicked = false;
      }, 100);

      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (!features.length) return;
      const clusterId = features[0].properties?.cluster_id;
      const source = map.getSource('schrony-local') as maplibregl.GeoJSONSource | undefined;
      if (!source || clusterId === undefined) return;

      source
        .getClusterExpansionZoom(clusterId)
        .then((zoom: number) => {
          const geom = features[0].geometry as { type: string; coordinates: [number, number] };
          map.easeTo({
            center: geom.coordinates,
            zoom,
          });
        })
        .catch(() => {});
    });

    map.on('mouseenter', 'clusters', () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', 'clusters', () => {
      map.getCanvas().style.cursor = '';
    });

    map.on('click', (e: maplibregl.MapMouseEvent) => {
      if (clusterClicked) return;
      if (e.originalEvent && e.originalEvent.button !== 0) return;

      let coords: maplibregl.LngLat | null = null;
      if (e.originalEvent) {
        const canvas = map.getCanvas();
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const scaleX = canvas.clientWidth / rect.width;
          const scaleY = canvas.clientHeight / rect.height;
          const canvasX = (e.originalEvent.clientX - rect.left) * scaleX;
          const canvasY = (e.originalEvent.clientY - rect.top) * scaleY;
          coords = map.unproject([canvasX, canvasY]);
        }
      }
      if (!coords) coords = e.lngLat;

      onPlacePinRef.current(coords.lat, coords.lng);
    });

    return () => {
      pushpinMarkerRef.current?.remove();
      pushpinMarkerRef.current = null;
      nearestMarkersRef.current.forEach((m: maplibregl.Marker) => m.remove());
      nearestMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [hostElement, mapRef, viewStateRef]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !shelterDb || !styleReadyRef.current) return;
    void attachShelterLayer(map, shelterDb);
  }, [mapRef, shelterDb]);

  const pinLat = pushpin?.lat;
  const pinLng = pushpin?.lng;

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pinLat === undefined || pinLng === undefined) {
      pushpinMarkerRef.current?.remove();
      pushpinMarkerRef.current = null;
      return;
    }

    if (!pushpinMarkerRef.current) {
      pushpinMarkerRef.current = new maplibregl.Marker({
        element: createPushpinElement(),
        anchor: 'bottom',
      })
        .setLngLat([pinLng, pinLat])
        .addTo(map);
    } else {
      pushpinMarkerRef.current.setLngLat([pinLng, pinLat]);
    }
  }, [mapRef, pinLat, pinLng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    nearestMarkersRef.current.forEach((m: maplibregl.Marker) => m.remove());
    nearestMarkersRef.current = [];

    for (const item of nearestShelters) {
      const marker = new maplibregl.Marker({
        element: createBadgeElement(item.index),
        offset: [14, -14],
        anchor: 'center',
      })
        .setLngLat([item.shelter.lng, item.shelter.lat])
        .addTo(map);
      nearestMarkersRef.current.push(marker);
    }
  }, [mapRef, nearestShelters]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyTarget) return;

    map.flyTo({
      center: [flyTarget.lng, flyTarget.lat],
      zoom: flyTarget.zoom ?? 16,
      essential: true,
    });
  }, [mapRef, flyTarget]);

  return null;
};
