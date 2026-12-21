import React from 'react';
import { formatDistance } from '../services/shelterService';
import { MapSlot } from '../components/MapSlotContext';
import {
  AvailabilityBadge,
  CivilDefenseEmblem,
  EmptySheltersPrompt,
  MapPinIconSvg,
  PosterQrCode,
} from '../components/poster/PosterShared';
import { EmergencyPills } from './shared';
import { getPinAddressLabel, resolvePosterTitles } from './helpers';
import { CLASSIC_HAZARD_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const ClassicHazardTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, CLASSIC_HAZARD_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      <div className="hazard-stripes-red" style={{ height: '16px', width: '100%', flexShrink: 0 }} />

      <div style={{ padding: '18px 32px 14px 32px', backgroundColor: '#ffffff', textAlign: 'center', flexShrink: 0 }}>
        {config.buildingLabel && (
          <div
            style={{
              display: 'inline-block',
              fontSize: '10px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#111827',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              padding: '2px 10px',
              borderRadius: '9999px',
              marginBottom: '6px',
            }}
          >
            {config.buildingLabel}
          </div>
        )}
        <h2
          style={{
            fontSize: '32px',
            fontWeight: 900,
            color: '#111827',
            textTransform: 'uppercase',
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            margin: 0,
          }}
        >
          {title}
        </h2>
        <h3
          style={{
            fontSize: '14px',
            fontWeight: 800,
            color: '#dc2626',
            textTransform: 'uppercase',
            margin: '5px 0 0 0',
          }}
        >
          {subtitle}
        </h3>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          position: 'relative',
          borderTop: '4px solid #111827',
          borderBottom: '4px solid #111827',
        }}
      >
        <MapSlot />
      </div>

      <div
        style={{
          backgroundColor: '#f9fafb',
          padding: '12px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          borderTop: '1px solid #e5e7eb',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '8px',
            borderBottom: '1px solid #e5e7eb',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
            <MapPinIconSvg size={16} color="#dc2626" />
            <span style={{ fontSize: '11px', fontWeight: 900, color: '#111827', textTransform: 'uppercase', flexShrink: 0 }}>
              Lokalizacja:
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#1f2937',
                textTransform: 'uppercase',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {getPinAddressLabel(pushpin)}
            </span>
          </div>
          {config.assemblyPoint && (
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#1e3a8a', flexShrink: 0 }}>
              Zbiórka: {config.assemblyPoint}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '8px 0 6px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <CivilDefenseEmblem size={18} />
            <h4 style={{ fontSize: '11px', fontWeight: 900, color: '#111827', textTransform: 'uppercase', margin: 0 }}>
              3 Najbliższe schrony / miejsca ochronne:
            </h4>
          </div>
          <EmergencyPills config={config} />
        </div>

        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '6px' }}>
            {nearestShelters.map((item) => (
              <div
                key={item.shelter.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '9px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '4px' }}>
                    <span
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '9999px',
                        backgroundColor: '#1d4ed8',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.index}
                    </span>
                    <span
                      style={{
                        backgroundColor: '#f3f4f6',
                        color: '#111827',
                        border: '1px solid #d1d5db',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 800,
                      }}
                    >
                      {formatDistance(item.distanceMeters)}
                      {config.showWalkTime ? ` • ~${item.walkMinutes} min` : ''}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', lineHeight: 1.3 }}>
                    {item.shelter.adres}
                  </div>
                </div>
                {config.showAvailability && (
                  <div style={{ marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <AvailabilityBadge value={item.shelter.dostepnosc} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {(config.localNote || (config.showQrCode && pushpin)) ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              paddingTop: '6px',
              borderTop: '1px solid #e5e7eb',
            }}
          >
            <div style={{ flex: 1 }}>
              {config.localNote ? (
                <div
                  style={{
                    backgroundColor: '#fef3c7',
                    border: '1px solid #fcd34d',
                    borderRadius: '6px',
                    padding: '5px 8px',
                    fontSize: '10px',
                    color: '#78350f',
                    fontWeight: 700,
                    marginBottom: '4px',
                  }}
                >
                  UWAGI LOKALNE: {config.localNote}
                </div>
              ) : (
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#4b5563' }}>
                  W razie ogłoszenia alarmu zamknij okna, odłącz gaz i prąd oraz udaj się niezwłocznie do najbliższego schronu.
                </div>
              )}
              <div style={{ fontSize: '9px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', marginTop: '2px' }}>
                Data wygenerowania: {generatedDate}
              </div>
            </div>
            {config.showQrCode && pushpin && (
              <PosterQrCode
                lat={pushpin.lat}
                lng={pushpin.lng}
                targetLat={first?.shelter.lat}
                targetLng={first?.shelter.lng}
                size={54}
                label="Nawiguj (OSM)"
              />
            )}
          </div>
        ) : (
          <div
            style={{
              marginTop: '6px',
              paddingTop: '6px',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '10px',
              fontWeight: 700,
              color: '#6b7280',
              textTransform: 'uppercase',
            }}
          >
            <span>W razie ogłoszenia alarmu udaj się niezwłocznie do najbliższego schronu</span>
            <span>Data wygenerowania: {generatedDate}</span>
          </div>
        )}
      </div>

      <div className="hazard-stripes-red" style={{ height: '16px', width: '100%', flexShrink: 0 }} />
    </div>
  );
};
