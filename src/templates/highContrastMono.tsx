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
import { HIGH_CONTRAST_MONO_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const HighContrastMonoTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, HIGH_CONTRAST_MONO_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas" style={{ backgroundColor: '#ffffff', color: '#000000' }}>
      <div className="hazard-stripes-mono" style={{ height: '10px', width: '100%', flexShrink: 0 }} />

      <div
        style={{
          padding: '16px 28px 12px 28px',
          borderBottom: '3px solid #111827',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <CivilDefenseEmblem size={42} mono />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '9px', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#374151' }}>
              KARTA OCHRONY LUDNOŚCI • WERSJA DO DRUKU CZARNO-BIAŁEGO
            </div>
            <h2 style={{ fontSize: '23px', fontWeight: 900, margin: '2px 0 0 0', lineHeight: 1.1, textTransform: 'uppercase' }}>
              {title}
            </h2>
            <p style={{ fontSize: '12px', fontWeight: 600, color: '#1f2937', margin: '3px 0 0 0' }}>{subtitle}</p>
          </div>
        </div>

        <div
          style={{
            border: '2px solid #111827',
            borderRadius: '6px',
            padding: '6px 12px',
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase' }}>Alarm</div>
          <div style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1 }}>
            {config.emergencyContacts[0]?.number || '112'}
          </div>
        </div>
      </div>

      <div
        style={{
          padding: '8px 28px',
          borderBottom: '1px solid #111827',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          flexShrink: 0,
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
          <MapPinIconSvg size={15} color="#111827" />
          <strong style={{ textTransform: 'uppercase', flexShrink: 0 }}>Punkt wywieszenia:</strong>
          <span style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {config.buildingLabel ? `${config.buildingLabel} — ` : ''}
            {getPinAddressLabel(pushpin)}
          </span>
        </div>
        {config.assemblyPoint && (
          <span style={{ fontSize: '10px', fontWeight: 800, border: '1px solid #111827', padding: '1px 6px', flexShrink: 0 }}>
            Zbiórka: {config.assemblyPoint}
          </span>
        )}
      </div>

      <div style={{ flex: 1, minHeight: 0, padding: '12px 28px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, minHeight: 0, border: '2px solid #111827', position: 'relative' }}>
          <MapSlot grayscale />
        </div>
      </div>

      <div style={{ padding: '0 28px 14px 28px', flexShrink: 0 }}>
        <div style={{ fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '0.04em' }}>
          3 Najbliższe punkty schronienia (dane z rejestru):
        </div>

        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt mono />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
            {nearestShelters.map((item) => (
              <div
                key={item.shelter.id}
                style={{
                  border: '1.5px solid #111827',
                  borderRadius: '4px',
                  padding: '7px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      border: '2px solid #111827',
                      fontWeight: 900,
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {item.index}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.shelter.adres}
                    </div>
                    <div style={{ fontSize: '10px', color: '#374151' }}>
                      {item.shelter.rodzaj} {item.shelter.gmina ? `• gm. ${item.shelter.gmina}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  {config.showAvailability && <AvailabilityBadge value={item.shelter.dostepnosc} mono />}
                  <span style={{ fontSize: '12px', fontWeight: 900, borderLeft: '1px solid #111827', paddingLeft: '8px' }}>
                    {formatDistance(item.distanceMeters)}
                    {config.showWalkTime ? ` (~${item.walkMinutes} min)` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            borderTop: '2px solid #111827',
            paddingTop: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ flex: 1 }}>
            {config.showInstructions && (
              <div style={{ fontSize: '10px', fontWeight: 700, lineHeight: 1.4, marginBottom: '4px' }}>
                <strong>ZASADY ALARMU:</strong> {EVACUATION_STEPS.map((s, i) => `${i + 1}) ${s}`).join(' ')}
              </div>
            )}
            {config.localNote && (
              <div style={{ fontSize: '10px', fontWeight: 800, border: '1px solid #111827', padding: '3px 6px', marginBottom: '4px' }}>
                UWAGI: {config.localNote}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
              <EmergencyPills config={config} mono />
              <span style={{ fontSize: '9px', fontWeight: 800 }}>WYDRUK: {generatedDate}</span>
            </div>
          </div>

          {config.showQrCode && pushpin && (
            <PosterQrCode
              lat={pushpin.lat}
              lng={pushpin.lng}
              targetLat={first?.shelter.lat}
              targetLng={first?.shelter.lng}
              size={64}
              label="Trasa w telefonie"
            />
          )}
        </div>
      </div>

      <div className="hazard-stripes-mono" style={{ height: '10px', width: '100%', flexShrink: 0 }} />
    </div>
  );
};
