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
import { ACTION_SPLIT_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const ActionSplitTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, ACTION_SPLIT_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      <div
        style={{
          backgroundColor: '#b91c1c',
          color: '#ffffff',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fecaca' }}>
            Szybka Procedura Alarmowa {config.buildingLabel ? `• ${config.buildingLabel}` : ''}
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 900, margin: '2px 0 0 0', textTransform: 'uppercase', lineHeight: 1.1 }}>
            {title}
          </h2>
          <p style={{ fontSize: '11px', color: '#fee2e2', margin: '2px 0 0 0' }}>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <CivilDefenseEmblem size={40} />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: '7fr 5fr',
          gap: '14px',
          padding: '14px 24px 10px 24px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div
            style={{
              flex: 1,
              minHeight: 0,
              border: '2px solid #111827',
              borderRadius: '8px',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <MapSlot />
          </div>
          <div
            style={{
              marginTop: '8px',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '7px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              flexShrink: 0,
            }}
          >
            <MapPinIconSvg size={15} color="#dc2626" />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '9px', fontWeight: 800, color: '#6b7280', textTransform: 'uppercase' }}>Twoja lokalizacja</div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {getPinAddressLabel(pushpin)}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px', minHeight: 0 }}>
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '2px solid #fca5a5',
              borderRadius: '8px',
              padding: '10px 12px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 900, color: '#991b1b', textTransform: 'uppercase', marginBottom: '6px' }}>
              Co zrobić w 60 sekund
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {EVACUATION_STEPS.map((step, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '7px', fontSize: '10.5px', color: '#1f2937' }}>
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '9999px',
                      backgroundColor: '#b91c1c',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '1px',
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ fontWeight: 700, lineHeight: 1.3 }}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#eff6ff',
              border: '1.5px solid #bfdbfe',
              borderRadius: '8px',
              padding: '9px 11px',
            }}
          >
            <div style={{ fontSize: '10px', fontWeight: 900, color: '#1e3a8a', textTransform: 'uppercase', marginBottom: '4px' }}>
              Plecak ewakuacyjny (checklista)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3px', fontSize: '10px', color: '#1e293b', fontWeight: 600 }}>
              <div>[ ] Dokumenty tożsamości, gotówka i klucze</div>
              <div>[ ] Woda pitna (min. 2L/os.) i suchy prowiant</div>
              <div>[ ] Leki przyjmowane na stałe i apteczka</div>
              <div>[ ] Latarka, powerbank, radio na baterie</div>
              <div>[ ] Ciepła odzież i kurtka przeciwdeszczowa</div>
            </div>
          </div>

          {config.showSirenGuide && (
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1.5px solid #cbd5e1',
                borderRadius: '8px',
                padding: '9px 11px',
              }}
            >
              <div style={{ fontSize: '10px', fontWeight: 900, color: '#0f172a', textTransform: 'uppercase', marginBottom: '4px' }}>
                Sygnały syren (3 minuty)
              </div>
              <div style={{ fontSize: '10px', color: '#334155', lineHeight: 1.4 }}>
                <div>
                  <strong style={{ color: '#b91c1c' }}>ALARM:</strong> dźwięk modulowany (narastający/opadający)
                </div>
                <div>
                  <strong style={{ color: '#15803d' }}>ODWOŁANIE:</strong> dźwięk ciągły przez 3 minuty
                </div>
              </div>
            </div>
          )}

          {(config.assemblyPoint || config.localNote) && (
            <div
              style={{
                backgroundColor: '#fffbeb',
                border: '1px solid #fcd34d',
                borderRadius: '8px',
                padding: '8px 10px',
                fontSize: '10px',
                color: '#78350f',
              }}
            >
              {config.assemblyPoint && (
                <div style={{ fontWeight: 800, marginBottom: config.localNote ? '3px' : 0 }}>
                  Zbiórka: {config.assemblyPoint}
                </div>
              )}
              {config.localNote && <div style={{ fontWeight: 700 }}>{config.localNote}</div>}
            </div>
          )}

          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1.5px solid #111827',
              borderRadius: '8px',
              padding: '9px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
            }}
          >
            <div>
              <div style={{ fontSize: '9px', fontWeight: 900, textTransform: 'uppercase', color: '#475569', marginBottom: '4px' }}>
                Numery alarmowe
              </div>
              <EmergencyPills config={config} />
              <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '5px', fontWeight: 700 }}>
                Wygenerowano: {generatedDate}
              </div>
            </div>
            {config.showQrCode && pushpin && (
              <PosterQrCode
                lat={pushpin.lat}
                lng={pushpin.lng}
                targetLat={first?.shelter.lat}
                targetLng={first?.shelter.lng}
                size={68}
                label="Nawigacja"
              />
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 16px 24px', flexShrink: 0 }}>
        <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', color: '#111827', marginBottom: '6px' }}>
          Najbliższe 3 obiekty ochronne według odległości:
        </div>
        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {nearestShelters.map((item) => (
              <div
                key={item.shelter.id}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1.5px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '8px 10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span
                    style={{
                      backgroundColor: '#b91c1c',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '1px 7px',
                      borderRadius: '9999px',
                    }}
                  >
                    #{item.index} • {formatDistance(item.distanceMeters)}
                  </span>
                  {config.showWalkTime && (
                    <span style={{ fontSize: '10px', fontWeight: 800, color: '#334155' }}>~{item.walkMinutes} min</span>
                  )}
                </div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', lineHeight: 1.25 }}>{item.shelter.adres}</div>
                {config.showAvailability && (
                  <div style={{ marginTop: '5px' }}>
                    <AvailabilityBadge value={item.shelter.dostepnosc} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
