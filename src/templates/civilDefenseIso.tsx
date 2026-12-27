import React from 'react';
import { formatDistance } from '../services/shelterService';
import { MapSlot } from '../components/MapSlotContext';
import {
  AvailabilityBadge,
  CivilDefenseEmblem,
  EmptySheltersPrompt,
  PosterQrCode,
} from '../components/poster/PosterShared';
import { EmergencyPills } from './shared';
import { EVACUATION_STEPS, getPinAddressLabel, resolvePosterTitles } from './helpers';
import { CIVIL_DEFENSE_ISO_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const CivilDefenseIsoTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, CIVIL_DEFENSE_ISO_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      <div className="hazard-stripes-amber" style={{ height: '14px', width: '100%', flexShrink: 0 }} />

      <div
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '14px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexShrink: 0,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span
              style={{
                backgroundColor: '#f59e0b',
                color: '#0f172a',
                fontSize: '10px',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: '3px',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              Ochrona Ludności • PN / ISO Alert
            </span>
            {config.buildingLabel && (
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#cbd5e1' }}>{config.buildingLabel}</span>
            )}
          </div>
          <h2 style={{ fontSize: '25px', fontWeight: 900, color: '#fbbf24', margin: 0, textTransform: 'uppercase', lineHeight: 1.1 }}>
            {title}
          </h2>
          <p style={{ fontSize: '12px', color: '#e2e8f0', margin: '3px 0 0 0', fontWeight: 500 }}>{subtitle}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <CivilDefenseEmblem size={42} />
          <div
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              padding: '6px 10px',
              borderRadius: '6px',
              textAlign: 'center',
              border: '2px solid #fca5a5',
            }}
          >
            <div style={{ fontSize: '8px', fontWeight: 800, textTransform: 'uppercase' }}>Alarm</div>
            <div style={{ fontSize: '18px', fontWeight: 900, lineHeight: 1 }}>
              {config.emergencyContacts[0]?.number || '112'}
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: config.showSirenGuide ? '1.15fr 1fr' : '1fr',
          gap: '10px',
          padding: '10px 28px',
          backgroundColor: '#fffbeb',
          borderBottom: '2px solid #f59e0b',
          flexShrink: 0,
        }}
      >
        <div style={{ backgroundColor: '#ffffff', border: '1.5px solid #f59e0b', borderRadius: '6px', padding: '7px 10px' }}>
          <div style={{ fontSize: '9px', fontWeight: 900, color: '#b45309', textTransform: 'uppercase', marginBottom: '2px' }}>
            Punkt startowy (Tu jesteś)
          </div>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#111827' }}>{getPinAddressLabel(pushpin)}</div>
          {config.assemblyPoint && (
            <div style={{ fontSize: '10px', fontWeight: 700, color: '#1e3a8a', marginTop: '2px' }}>
              Punkt zbiórki: {config.assemblyPoint}
            </div>
          )}
        </div>

        {config.showSirenGuide && (
          <div style={{ backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '6px', padding: '7px 10px' }}>
            <div style={{ fontSize: '9px', fontWeight: 900, color: '#fbbf24', textTransform: 'uppercase', marginBottom: '2px' }}>
              Sygnały syren alarmowych
            </div>
            <div style={{ fontSize: '10px', lineHeight: 1.35 }}>
              <div>
                <strong style={{ color: '#fca5a5' }}>OGŁOSZENIE:</strong> dźwięk modulowany (3 min)
              </div>
              <div>
                <strong style={{ color: '#86efac' }}>ODWOŁANIE:</strong> dźwięk ciągły (3 min)
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ flex: 1, minHeight: 0, position: 'relative', borderBottom: '3px solid #0f172a' }}>
        <MapSlot />
      </div>

      <div style={{ padding: '12px 28px', backgroundColor: '#ffffff', flexShrink: 0 }}>
        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '8px' }}>
            {nearestShelters.map((item) => (
              <div
                key={item.shelter.id}
                style={{
                  border: '2px solid #f59e0b',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    backgroundColor: '#fef3c7',
                    padding: '4px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #fcd34d',
                  }}
                >
                  <span
                    style={{
                      backgroundColor: '#0f172a',
                      color: '#fbbf24',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '1px 7px',
                      borderRadius: '9999px',
                    }}
                  >
                    SCHRON #{item.index}
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#111827' }}>
                    {formatDistance(item.distanceMeters)}
                  </span>
                </div>
                <div style={{ padding: '8px 9px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', lineHeight: 1.3 }}>
                    {item.shelter.adres}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px', gap: '4px' }}>
                    {config.showWalkTime && (
                      <span style={{ fontSize: '10px', fontWeight: 700, color: '#b45309' }}>~{item.walkMinutes} min pieszo</span>
                    )}
                    {config.showAvailability && <AvailabilityBadge value={item.shelter.dostepnosc} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            borderTop: '1px solid #e5e7eb',
            paddingTop: '8px',
          }}
        >
          <div style={{ flex: 1 }}>
            {config.localNote && (
              <div style={{ fontSize: '10px', fontWeight: 800, color: '#92400e', backgroundColor: '#fef3c7', padding: '3px 7px', borderRadius: '4px', marginBottom: '4px' }}>
                {config.localNote}
              </div>
            )}
            {config.showInstructions && (
              <div style={{ fontSize: '10px', color: '#374151', fontWeight: 600 }}>
                {EVACUATION_STEPS.join(' • ')}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '5px' }}>
              <EmergencyPills config={config} />
              <span style={{ fontSize: '9px', fontWeight: 700, color: '#6b7280' }}>DATA: {generatedDate}</span>
            </div>
          </div>

          {config.showQrCode && pushpin && (
            <PosterQrCode
              lat={pushpin.lat}
              lng={pushpin.lng}
              targetLat={first?.shelter.lat}
              targetLng={first?.shelter.lng}
              size={60}
              label="Skanuj trasę"
            />
          )}
        </div>
      </div>

      <div className="hazard-stripes-amber" style={{ height: '14px', width: '100%', flexShrink: 0 }} />
    </div>
  );
};
