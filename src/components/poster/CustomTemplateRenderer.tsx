import React from 'react';
import type {
  CustomTemplateSchema,
  CustomTemplateSectionKey,
  NearestShelter,
  PosterConfig,
  PushpinState,
} from '../../types/poster';
import { formatDistance } from '../../services/shelterService';
import { MapSlot } from '../MapSlotContext';
import {
  AvailabilityBadge,
  CivilDefenseEmblem,
  EmptySheltersPrompt,
  MapPinIconSvg,
  PosterQrCode,
} from './PosterShared';

interface CustomTemplateRendererProps {
  schema: CustomTemplateSchema;
  config: PosterConfig;
  pushpin: PushpinState | null;
  nearestShelters: NearestShelter[];
  generatedDate: string;
}

const EVACUATION_STEPS = [
  'Zamknij okna i drzwi wejściowe.',
  'Odetnij gaz, wyłącz prąd i zakręć zawór wody.',
  'Zabierz dokumenty, leki, wodę (min. 2L) i latarkę.',
  'Nie korzystaj z windy — idź pieszo do schronu.',
];

function getStripeClass(variant: CustomTemplateSchema['theme']['stripeVariant']): string | null {
  switch (variant) {
    case 'red-white':
      return 'hazard-stripes-red';
    case 'amber-black':
      return 'hazard-stripes-amber';
    case 'mono':
      return 'hazard-stripes-mono';
    case 'none':
    default:
      return null;
  }
}

export const CustomTemplateRenderer: React.FC<CustomTemplateRendererProps> = ({
  schema,
  config,
  pushpin,
  nearestShelters,
  generatedDate,
}) => {
  const { theme, layout } = schema;
  const stripeClass = getStripeClass(theme.stripeVariant);
  const title = config.title.trim() || schema.defaults.title;
  const subtitle = config.subtitle.trim() || schema.defaults.subtitle;
  const first = nearestShelters[0];
  const hiddenSet = new Set(schema.hiddenSections);

  const pinText = !pushpin
    ? 'Kliknij na mapie, aby postawić pinezkę'
    : pushpin.isResolvingAddress
      ? 'Sprawdzanie adresu...'
      : pushpin.address;

  const isSplit = layout.bodyMode !== 'map-full';
  const sidebarKeys: CustomTemplateSectionKey[] = ['evacuation-steps', 'siren-guide'];

  const renderSection = (key: CustomTemplateSectionKey): React.ReactNode => {
    if (hiddenSet.has(key)) return null;

    switch (key) {
      case 'pin-address':
        return (
          <div
            key={key}
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1.5px solid ${theme.borderColor}`,
              borderRadius: '6px',
              padding: '7px 10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
              <MapPinIconSvg size={15} color={theme.accentColor} />
              <span style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', color: '#111827', flexShrink: 0 }}>
                Lokalizacja:
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  color: '#111827',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {config.buildingLabel ? `${config.buildingLabel} — ` : ''}
                {pinText}
              </span>
            </div>
            {config.assemblyPoint && (
              <span style={{ fontSize: '10px', fontWeight: 700, color: theme.accentColor, flexShrink: 0 }}>
                Zbiórka: {config.assemblyPoint}
              </span>
            )}
          </div>
        );

      case 'shelters':
        return (
          <div key={key}>
            <div style={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', color: '#111827', marginBottom: '5px' }}>
              3 Najbliższe miejsca ochronne:
            </div>
            {nearestShelters.length === 0 ? (
              <EmptySheltersPrompt mono={theme.mapGrayscale} />
            ) : layout.sheltersStyle === 'rows-3' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {nearestShelters.map((item) => (
                  <div
                    key={item.shelter.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: `1.5px solid ${theme.borderColor}`,
                      borderRadius: '5px',
                      padding: '6px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                          backgroundColor: theme.accentColor,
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
                      <span style={{ fontSize: '11px', fontWeight: 800, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.shelter.adres}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      {config.showAvailability && <AvailabilityBadge value={item.shelter.dostepnosc} mono={theme.mapGrayscale} />}
                      <span style={{ fontSize: '11px', fontWeight: 900, color: '#111827' }}>
                        {formatDistance(item.distanceMeters)}
                        {config.showWalkTime ? ` (~${item.walkMinutes} min)` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {nearestShelters.map((item) => (
                  <div
                    key={item.shelter.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: `2px solid ${theme.borderColor}`,
                      borderRadius: '7px',
                      padding: '8px 9px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '9999px',
                            backgroundColor: theme.accentColor,
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: 900,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {item.index}
                        </span>
                        <span style={{ fontSize: '10px', fontWeight: 900, color: '#111827' }}>
                          {formatDistance(item.distanceMeters)}
                          {config.showWalkTime ? ` • ~${item.walkMinutes} min` : ''}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: '#111827', lineHeight: 1.28 }}>
                        {item.shelter.adres}
                      </div>
                    </div>
                    {config.showAvailability && (
                      <div style={{ marginTop: '5px' }}>
                        <AvailabilityBadge value={item.shelter.dostepnosc} mono={theme.mapGrayscale} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'evacuation-steps':
        if (!config.showInstructions) return null;
        return (
          <div
            key={key}
            style={{
              backgroundColor: theme.surfaceBg,
              border: `1.5px solid ${theme.borderColor}`,
              borderRadius: '6px',
              padding: '8px 10px',
            }}
          >
            <div style={{ fontSize: '10px', fontWeight: 900, color: theme.accentColor, textTransform: 'uppercase', marginBottom: '4px' }}>
              Zasady postępowania przed wyjściem
            </div>
            {isSplit ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '10px', fontWeight: 700, color: '#1f2937' }}>
                {EVACUATION_STEPS.map((s, idx) => (
                  <div key={idx}>
                    {idx + 1}. {s}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: '10px', fontWeight: 700, color: '#1f2937' }}>
                {EVACUATION_STEPS.map((s, idx) => `${idx + 1}) ${s}`).join(' ')}
              </div>
            )}
          </div>
        );

      case 'siren-guide':
        if (!config.showSirenGuide) return null;
        return (
          <div
            key={key}
            style={{
              backgroundColor: '#ffffff',
              border: `1.5px solid ${theme.borderColor}`,
              borderRadius: '6px',
              padding: '7px 10px',
              fontSize: '10px',
              color: '#1f2937',
            }}
          >
            <div style={{ fontSize: '9px', fontWeight: 900, color: '#111827', textTransform: 'uppercase', marginBottom: '2px' }}>
              Sygnały alarmowe syren (3 minuty)
            </div>
            <div>
              <strong>ALARM:</strong> dźwięk modulowany • <strong>ODWOŁANIE:</strong> dźwięk ciągły
            </div>
          </div>
        );

      case 'notes-footer':
        return (
          <div
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              paddingTop: '6px',
              borderTop: `1.5px solid ${theme.borderColor}`,
            }}
          >
            <div style={{ flex: 1 }}>
              {config.localNote && (
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#111827',
                    backgroundColor: theme.surfaceBg,
                    border: `1px solid ${theme.borderColor}`,
                    borderRadius: '4px',
                    padding: '4px 7px',
                    marginBottom: '5px',
                  }}
                >
                  UWAGI: {config.localNote}
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                {config.emergencyContacts.map((c, idx) => (
                  <span
                    key={`${c.number}-${idx}`}
                    style={{
                      fontSize: '10px',
                      fontWeight: 900,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      border: `1.5px solid ${idx === 0 ? theme.accentColor : theme.borderColor}`,
                      color: idx === 0 ? theme.accentColor : '#111827',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    {c.number} ({c.label})
                  </span>
                ))}
                <span style={{ fontSize: '9px', fontWeight: 700, color: '#4b5563', marginLeft: 'auto' }}>
                  Data: {generatedDate}
                </span>
              </div>
            </div>

            {layout.qrPlacement === 'footer' && config.showQrCode && pushpin && (
              <PosterQrCode
                lat={pushpin.lat}
                lng={pushpin.lng}
                targetLat={first?.shelter.lat}
                targetLng={first?.shelter.lng}
                size={56}
                label="Nawiguj"
              />
            )}
          </div>
        );
    }
  };

  const splitSideKeys = schema.sectionsOrder.filter((k) => sidebarKeys.includes(k) && !hiddenSet.has(k));
  const bottomKeys = isSplit
    ? schema.sectionsOrder.filter((k) => !sidebarKeys.includes(k))
    : schema.sectionsOrder;

  return (
    <div id="poster-preview" className="poster-a4-canvas">
      {stripeClass && <div className={stripeClass} style={{ height: '12px', width: '100%', flexShrink: 0 }} />}

      {/* CUSTOMIZABLE HEADER */}
      <div
        style={{
          backgroundColor: theme.headerBg,
          color: theme.headerText,
          padding: '15px 28px',
          borderBottom: `4px solid ${theme.accentColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexShrink: 0,
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          {config.buildingLabel && (
            <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', opacity: 0.85, marginBottom: '2px' }}>
              {config.buildingLabel}
            </div>
          )}
          <h2 style={{ fontSize: '25px', fontWeight: 900, margin: 0, lineHeight: 1.1, textTransform: 'uppercase' }}>
            {title}
          </h2>
          <p style={{ fontSize: '12px', fontWeight: 700, margin: '3px 0 0 0', opacity: 0.9 }}>{subtitle}</p>
        </div>

        <div style={{ flexShrink: 0 }}>
          {layout.qrPlacement === 'header' && config.showQrCode && pushpin ? (
            <div style={{ backgroundColor: '#ffffff', padding: '5px', borderRadius: '6px' }}>
              <PosterQrCode
                lat={pushpin.lat}
                lng={pushpin.lng}
                targetLat={first?.shelter.lat}
                targetLng={first?.shelter.lng}
                size={68}
                label="Trasa QR"
              />
            </div>
          ) : (
            <CivilDefenseEmblem size={42} mono={theme.mapGrayscale} />
          )}
        </div>
      </div>

      {/* MAIN MAP AREA (FULL OR SPLIT) */}
      {isSplit ? (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'grid',
            gridTemplateColumns: layout.bodyMode === 'split-left-map' ? '7fr 5fr' : '5fr 7fr',
            gap: '12px',
            padding: '12px 24px 8px 24px',
          }}
        >
          {layout.bodyMode === 'split-left-map' ? (
            <>
              <div style={{ border: `2px solid ${theme.borderColor}`, borderRadius: '6px', overflow: 'hidden', minHeight: 0 }}>
                <MapSlot grayscale={theme.mapGrayscale} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'flex-start' }}>
                {splitSideKeys.map((k) => renderSection(k))}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'flex-start' }}>
                {splitSideKeys.map((k) => renderSection(k))}
              </div>
              <div style={{ border: `2px solid ${theme.borderColor}`, borderRadius: '6px', overflow: 'hidden', minHeight: 0 }}>
                <MapSlot grayscale={theme.mapGrayscale} />
              </div>
            </>
          )}
        </div>
      ) : (
        <div style={{ flex: 1, minHeight: 0, padding: '12px 28px 8px 28px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, minHeight: 0, border: `2.5px solid ${theme.borderColor}`, borderRadius: '6px', overflow: 'hidden' }}>
            <MapSlot grayscale={theme.mapGrayscale} />
          </div>
        </div>
      )}

      {/* ORDERED SECTIONS */}
      <div
        style={{
          padding: isSplit ? '4px 24px 14px 24px' : '4px 28px 14px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          flexShrink: 0,
        }}
      >
        {bottomKeys.map((k) => renderSection(k))}
      </div>

      {stripeClass && <div className={stripeClass} style={{ height: '12px', width: '100%', flexShrink: 0 }} />}
    </div>
  );
};
