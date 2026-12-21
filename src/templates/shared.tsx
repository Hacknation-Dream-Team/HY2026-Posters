import React from 'react';
import type { PosterConfig } from '../types/poster';

export const EmergencyPills: React.FC<{ config: PosterConfig; mono?: boolean }> = ({
  config,
  mono = false,
}) => (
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
