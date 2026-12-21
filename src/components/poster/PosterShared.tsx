import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export const CivilDefenseEmblem: React.FC<{ size?: number; mono?: boolean }> = ({
  size = 24,
  mono = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ flexShrink: 0 }}>
    <circle
      cx="24"
      cy="24"
      r="21"
      fill={mono ? '#ffffff' : '#f97316'}
      stroke="#111827"
      strokeWidth="3"
    />
    <polygon points="24,10 38,36 10,36" fill={mono ? '#111827' : '#2563eb'} />
  </svg>
);

export const MapPinIconSvg: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = '#dc2626',
}) => (
  <svg width={size} height={size} fill={color} viewBox="0 0 20 20" style={{ flexShrink: 0 }}>
    <path
      fillRule="evenodd"
      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
      clipRule="evenodd"
    />
  </svg>
);

export const PosterQrCode: React.FC<{
  lat: number;
  lng: number;
  targetLat?: number;
  targetLng?: number;
  size?: number;
  label?: string;
}> = ({ lat, lng, targetLat, targetLng, size = 76, label = 'Skanuj po nawigację' }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  const url =
    targetLat !== undefined && targetLng !== undefined
      ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${lat.toFixed(6)}%2C${lng.toFixed(6)}%3B${targetLat.toFixed(6)}%2C${targetLng.toFixed(6)}`
      : `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lng.toFixed(6)}#map=17/${lat.toFixed(6)}/${lng.toFixed(6)}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(
      url,
      {
        width: size * 2,
        margin: 1,
        color: {
          dark: '#111827',
          light: '#ffffff',
        },
      },
      (err, res) => {
        if (active && !err && res) {
          setDataUrl(res);
        }
      }
    );
    return () => {
      active = false;
    };
  }, [url, size]);

  if (!dataUrl) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
      <img
        src={dataUrl}
        alt="Kod QR nawigacji"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: '1px solid #d1d5db',
          borderRadius: '4px',
          padding: '2px',
          backgroundColor: '#ffffff',
          display: 'block',
        }}
      />
      {label && (
        <span
          style={{
            fontSize: '9px',
            fontWeight: 700,
            color: '#374151',
            marginTop: '3px',
            lineHeight: 1.15,
            maxWidth: `${size + 16}px`,
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export const EmptySheltersPrompt: React.FC<{ mono?: boolean }> = ({ mono = false }) => (
  <div
    style={{
      padding: '18px 16px',
      textAlign: 'center',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: `2px dashed ${mono ? '#111827' : '#d1d5db'}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        color: mono ? '#111827' : '#dc2626',
        fontWeight: 800,
        fontSize: '12px',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
      }}
    >
      <MapPinIconSvg size={15} color={mono ? '#111827' : '#dc2626'} />
      <span>Wskaż punkt na mapie lub wpisz adres w panelu</span>
    </div>
    <p style={{ color: '#4b5563', fontSize: '11px', margin: 0 }}>
      Po postawieniu pinezki automatycznie wyznaczymy 3 najbliższe obiekty ochronne z bazy 86 520 schronów w Polsce.
    </p>
  </div>
);

export const AvailabilityBadge: React.FC<{ value: string; mono?: boolean }> = ({ value, mono = false }) => {
  if (mono) {
    return (
      <span
        style={{
          fontSize: '9px',
          fontWeight: 800,
          textTransform: 'uppercase',
          padding: '1px 6px',
          borderRadius: '3px',
          border: '1px solid #111827',
          color: '#111827',
          backgroundColor: '#ffffff',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </span>
    );
  }

  const is24h = value.toLowerCase().includes('całodob');
  const isHours = value.toLowerCase().includes('godziny');
  const bg = is24h ? '#dcfce7' : isHours ? '#fef3c7' : '#f3f4f6';
  const color = is24h ? '#166534' : isHours ? '#92400e' : '#374151';
  const border = is24h ? '#86efac' : isHours ? '#fcd34d' : '#d1d5db';

  return (
    <span
      style={{
        fontSize: '9px',
        fontWeight: 800,
        textTransform: 'uppercase',
        padding: '1px 6px',
        borderRadius: '4px',
        border: `1px solid ${border}`,
        color,
        backgroundColor: bg,
        whiteSpace: 'nowrap',
      }}
    >
      {value}
    </span>
  );
};
