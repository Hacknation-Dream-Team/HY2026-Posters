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
import { EVACUATION_STEPS, getPinAddressLabel, resolvePosterTitles } from './helpers';
import { COMPACT_QR_FIELD_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const CompactQrFieldTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, COMPACT_QR_FIELD_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      <div
        style={{
          backgroundColor: '#0f766e',
          color: '#ffffff',
          padding: '16px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexShrink: 0,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span
              style={{
                backgroundColor: '#ccfbf1',
                color: '#115e59',
                fontSize: '10px',
                fontWeight: 900,
                padding: '2px 8px',
                borderRadius: '4px',
                textTransform: 'uppercase',
              }}
            >
              Karta Ewakuacji + Nawigacja QR
            </span>
            {config.buildingLabel && (
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#99f6e4' }}>{config.buildingLabel}</span>
            )}
          </div>
          <h2 style={{ fontSize: '25px', fontWeight: 900, margin: 0, lineHeight: 1.1, textTransform: 'uppercase' }}>{title}</h2>
          <p style={{ fontSize: '12px', color: '#ccfbf1', margin: '4px 0 0 0' }}>{subtitle}</p>
          <div
            style={{
              marginTop: '8px',
              backgroundColor: 'rgba(15, 23, 42, 0.35)',
              padding: '5px 10px',
              borderRadius: '6px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              maxWidth: '100%',
            }}
          >
            <MapPinIconSvg size={14} color="#fcd34d" />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {getPinAddressLabel(pushpin)}
            </span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            padding: '8px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {config.showQrCode && pushpin ? (
            <PosterQrCode
              lat={pushpin.lat}
              lng={pushpin.lng}
              targetLat={first?.shelter.lat}
              targetLng={first?.shelter.lng}
              size={84}
              label="Otwórz trasę na telefonie"
            />
          ) : (
            <CivilDefenseEmblem size={64} />
          )}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, padding: '12px 28px', display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            border: '3px solid #0f766e',
            borderRadius: '10px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <MapSlot />
        </div>
      </div>

      <div style={{ padding: '0 28px 16px 28px', flexShrink: 0 }}>
        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '10px' }}>
            {nearestShelters.map((item) => (
              <div
                key={item.shelter.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid #14b8a6',
                  borderRadius: '8px',
                  padding: '9px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span
                      style={{
                        backgroundColor: '#0f766e',
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 900,
                        padding: '2px 8px',
                        borderRadius: '9999px',
                      }}
                    >
                      Punkt #{item.index}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 900, color: '#0f766e' }}>
                      {config.showWalkTime ? `~${item.walkMinutes} min` : formatDistance(item.distanceMeters)}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', lineHeight: 1.3 }}>{item.shelter.adres}</div>
                </div>
                <div style={{ marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#334155' }}>
                    {formatDistance(item.distanceMeters)}
                  </span>
                  {config.showAvailability && <AvailabilityBadge value={item.shelter.dostepnosc} />}
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            backgroundColor: '#f0fdfa',
            border: '1px solid #99f6e4',
            borderRadius: '8px',
            padding: '9px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
          }}
        >
          {config.localNote && (
            <div style={{ fontSize: '10px', fontWeight: 800, color: '#115e59' }}>
              UWAGA LOKALNA: {config.localNote}
            </div>
          )}
          {config.assemblyPoint && (
            <div style={{ fontSize: '10px', fontWeight: 800, color: '#1e3a8a' }}>
              PUNKT ZBIÓRKI SĄSIEDZKIEJ: {config.assemblyPoint}
            </div>
          )}
          {config.showInstructions && (
            <div style={{ fontSize: '10px', color: '#1e293b', fontWeight: 600 }}>
              <strong>Procedura:</strong> {EVACUATION_STEPS.join(' ')}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '4px', borderTop: '1px solid #ccfbf1' }}>
            <EmergencyPills config={config} />
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#0f766e' }}>Data: {generatedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
