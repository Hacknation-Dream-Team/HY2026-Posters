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
import { HOUSING_NOTICE_META } from './metadata';
import type { PosterTemplateProps } from './types';

export const HousingNoticeTemplate: React.FC<PosterTemplateProps> = ({
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { title, subtitle } = resolvePosterTitles(config, HOUSING_NOTICE_META);
  const first = nearestShelters[0];

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      <div
        style={{
          backgroundColor: '#1e3a8a',
          color: '#ffffff',
          padding: '16px 28px',
          borderBottom: '5px solid #dc2626',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#93c5fd' }}>
            Tablica Informacyjna • Zarządca / Wspólnota Mieszkaniowa
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 900, margin: '2px 0 0 0', textTransform: 'uppercase', lineHeight: 1.15 }}>
            {title}
          </h2>
          <p style={{ fontSize: '12px', color: '#dbeafe', margin: '2px 0 0 0' }}>{subtitle}</p>
        </div>
        <CivilDefenseEmblem size={44} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.3fr 1fr',
          gap: '10px',
          padding: '10px 28px',
          backgroundColor: '#eff6ff',
          borderBottom: '1px solid #bfdbfe',
          fontSize: '11px',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', color: '#1e40af' }}>
            Lokalizacja budynku (Punkt startowy)
          </div>
          <div style={{ fontWeight: 800, color: '#111827', marginTop: '1px' }}>
            {config.buildingLabel ? `${config.buildingLabel} — ` : ''}
            {getPinAddressLabel(pushpin)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', color: '#1e40af' }}>
            Punkt zbiórki / Uwagi zarządcy
          </div>
          <div style={{ fontWeight: 700, color: '#1f2937', marginTop: '1px' }}>
            {config.assemblyPoint || 'Zgodnie z komunikatem służb'}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, padding: '12px 28px 6px 28px', display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            flex: 1,
            minHeight: 0,
            border: '2px solid #1e3a8a',
            borderRadius: '6px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <MapSlot />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '10px',
            color: '#475569',
            fontWeight: 700,
            paddingTop: '5px',
          }}
        >
          <span>Legenda: Pinezka = Twój budynek • Symbol OC = Schron • 1–3 = Najbliższe</span>
          <span>Dane: Rejestr obiektów ochronnych</span>
        </div>
      </div>

      <div style={{ padding: '4px 28px 10px 28px', flexShrink: 0 }}>
        {nearestShelters.length === 0 ? (
          <EmptySheltersPrompt />
        ) : (
          <div style={{ border: '1.5px solid #1e3a8a', borderRadius: '6px', overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '36px 1.6fr 1fr 110px',
                backgroundColor: '#1e3a8a',
                color: '#ffffff',
                fontSize: '10px',
                fontWeight: 800,
                textTransform: 'uppercase',
                padding: '6px 10px',
              }}
            >
              <span>Nr</span>
              <span>Adres obiektu ochronnego</span>
              <span>Dostępność</span>
              <span style={{ textAlign: 'right' }}>Dystans</span>
            </div>
            {nearestShelters.map((item, idx) => (
              <div
                key={item.shelter.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '36px 1.6fr 1fr 110px',
                  alignItems: 'center',
                  padding: '7px 10px',
                  backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                  borderTop: '1px solid #cbd5e1',
                  fontSize: '11px',
                }}
              >
                <span
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '4px',
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    fontWeight: 900,
                    fontSize: '11px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.index}
                </span>
                <div style={{ paddingRight: '8px' }}>
                  <div style={{ fontWeight: 800, color: '#111827' }}>{item.shelter.adres}</div>
                  <div style={{ fontSize: '9px', color: '#475569' }}>
                    {item.shelter.gmina} {item.shelter.powiat ? `(${item.shelter.powiat})` : ''}
                  </div>
                </div>
                <div>{config.showAvailability ? <AvailabilityBadge value={item.shelter.dostepnosc} /> : '—'}</div>
                <div style={{ textAlign: 'right', fontWeight: 900, color: '#1e3a8a' }}>
                  {formatDistance(item.distanceMeters)}
                  {config.showWalkTime && (
                    <div style={{ fontSize: '9px', fontWeight: 700, color: '#475569' }}>~{item.walkMinutes} min pieszo</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          backgroundColor: '#f8fafc',
          borderTop: '1px solid #cbd5e1',
          padding: '10px 28px 14px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <div style={{ flex: 1 }}>
          {config.localNote && (
            <div style={{ fontSize: '10px', fontWeight: 800, color: '#991b1b', marginBottom: '4px' }}>
              WAŻNA INFORMACJA ZARZĄDCY: {config.localNote}
            </div>
          )}
          {config.showInstructions && (
            <div style={{ fontSize: '10px', color: '#334155', marginBottom: '5px' }}>
              <strong>Przed wyjściem z mieszkania:</strong> {EVACUATION_STEPS.join(' ')}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <EmergencyPills config={config} />
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#64748b' }}>Aktualizacja: {generatedDate}</span>
          </div>
        </div>
        {config.showQrCode && pushpin && (
          <PosterQrCode
            lat={pushpin.lat}
            lng={pushpin.lng}
            targetLat={first?.shelter.lat}
            targetLng={first?.shelter.lng}
            size={64}
            label="Mapa w telefonie"
          />
        )}
      </div>
    </div>
  );
};
