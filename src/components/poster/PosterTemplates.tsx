import React from 'react';
import type { CustomTemplateSchema, NearestShelter, PosterConfig, PushpinState } from '../../types/poster';
import { formatDistance } from '../../services/shelterService';
import { getTemplateMeta } from '../../constants/templates';
import { MapSlot } from '../MapSlotContext';
import { CustomTemplateRenderer } from './CustomTemplateRenderer';
import {
  AvailabilityBadge,
  CivilDefenseEmblem,
  EmptySheltersPrompt,
  MapPinIconSvg,
  PosterQrCode,
} from './PosterShared';

export interface PosterTemplateProps {
  config: PosterConfig;
  customSchema?: CustomTemplateSchema;
  pushpin: PushpinState | null;
  nearestShelters: NearestShelter[];
  generatedDate: string;
}

const EVACUATION_STEPS = [
  'Zamknij okna i drzwi wejściowe.',
  'Odetnij gaz, wyłącz prąd i zakręć zawór wody.',
  'Zabierz dokumenty, leki, wodę (min. 2L) i latarkę.',
  'Nie korzystaj z windy — udaj się pieszo do schronu.',
];

function getResolvedTitles(config: PosterConfig) {
  const meta = getTemplateMeta(config.templateId);
  return {
    title: config.title.trim() || meta.defaultTitle,
    subtitle: config.subtitle.trim() || meta.defaultSubtitle,
  };
}

function getPinAddressLabel(pushpin: PushpinState | null): string {
  if (!pushpin) return 'Kliknij na mapie, aby postawić pinezkę';
  if (pushpin.isResolvingAddress) return 'Sprawdzanie adresu...';
  return pushpin.address;
}

function renderEmergencyPills(config: PosterConfig, mono = false) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
      {config.emergencyContacts.map((c, idx) => (
        <span
          key={`${c.number}-${idx}`}
          style={{
            fontSize: idx === 0 ? '12px' : '10px',
            fontWeight: 900,
            padding: idx === 0 ? '2px 8px' : '2px 6px',
            borderRadius: '4px',
            border: `1.5px solid ${mono ? '#111827' : idx === 0 ? '#dc2626' : '#cbd5e1'}`,
            backgroundColor: mono ? '#ffffff' : idx === 0 ? '#fef2f2' : '#f1f5f9',
            color: mono ? '#111827' : idx === 0 ? '#b91c1c' : '#1e293b',
            whiteSpace: 'nowrap',
          }}
        >
          {c.number} ({c.label})
        </span>
      ))}
    </div>
  );
}

/* ============================================================================
 * 1. CLASSIC HAZARD (DEFAULT)
 * ========================================================================== */
const ClassicHazardTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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
          {renderEmergencyPills(config)}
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

        {(config.localNote || (config.showQrCode && pushpin)) && (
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
        )}

        {!(config.localNote || (config.showQrCode && pushpin)) && (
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

/* ============================================================================
 * 2. HIGH CONTRAST MONO (TONER-SAVER B&W LASER)
 * ========================================================================== */
const HighContrastMonoTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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
          <div style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1 }}>112</div>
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
              {renderEmergencyPills(config, true)}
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

/* ============================================================================
 * 3. CIVIL DEFENSE ISO (YELLOW / BLACK WARNING SIGNAGE)
 * ========================================================================== */
const CivilDefenseIsoTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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
            <div style={{ fontSize: '18px', fontWeight: 900, lineHeight: 1 }}>112</div>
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
              {renderEmergencyPills(config)}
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

/* ============================================================================
 * 4. HOUSING NOTICE (WSPÓLNOTA / ZARZĄDCA KLATKA SCHODOWA)
 * ========================================================================== */
const HousingNoticeTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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
            {renderEmergencyPills(config)}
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

/* ============================================================================
 * 5. ACTION SPLIT (2-COLUMN MAP + 60-SECOND PROCEDURE)
 * ========================================================================== */
const ActionSplitTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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

      {/* SPLIT BODY */}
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
        {/* LEFT COLUMN: MAP + LOCATION */}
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

        {/* RIGHT COLUMN: PROCEDURE + SIREN + BAG + QR */}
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
              {renderEmergencyPills(config)}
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

      {/* BOTTOM 3 SHELTERS */}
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

/* ============================================================================
 * 6. COMPACT QR FIELD (MOBILE HANDOFF + WALK TIME FOCUS)
 * ========================================================================== */
const CompactQrFieldTemplate: React.FC<PosterTemplateProps> = (props) => {
  const { config, pushpin, nearestShelters, generatedDate } = props;
  const { title, subtitle } = getResolvedTitles(config);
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
            {renderEmergencyPills(config)}
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#0f766e' }}>Data: {generatedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PosterTemplateRenderer: React.FC<PosterTemplateProps> = (props) => {
  switch (props.config.templateId) {
    case 'custom-editor':
      if (props.customSchema) {
        return (
          <CustomTemplateRenderer
            schema={props.customSchema}
            config={props.config}
            pushpin={props.pushpin}
            nearestShelters={props.nearestShelters}
            generatedDate={props.generatedDate}
          />
        );
      }
      return <ClassicHazardTemplate {...props} />;
    case 'high-contrast-mono':
      return <HighContrastMonoTemplate {...props} />;
    case 'civil-defense-iso':
      return <CivilDefenseIsoTemplate {...props} />;
    case 'housing-notice':
      return <HousingNoticeTemplate {...props} />;
    case 'action-split':
      return <ActionSplitTemplate {...props} />;
    case 'compact-qr-field':
      return <CompactQrFieldTemplate {...props} />;
    case 'classic-hazard':
    default:
      return <ClassicHazardTemplate {...props} />;
  }
};
