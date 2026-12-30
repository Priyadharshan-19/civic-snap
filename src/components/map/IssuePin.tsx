'use client';

import L from 'leaflet';
import { getPinColor } from '@/lib/utils';
import type { Issue } from '@/types';

export function createIssuePinIcon(issue: Issue, isSelected: boolean): L.DivIcon {
  const color = getPinColor(issue.severity, issue.status);
  const size = isSelected ? 22 : 16;
  const pulse = issue.status !== 'fixed' && issue.severity === 'urgent';

  return L.divIcon({
    className: 'civic-custom-pin',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size + 18}px;height:${size + 18}px;">
        ${
          pulse
            ? `<span class="civic-pin-pulse" style="position:absolute;width:${size + 4}px;height:${size + 4}px;border-radius:9999px;background:${color};opacity:0.55;"></span>`
            : ''
        }
        <span style="
          position:relative;
          display:block;
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${color};
          border:3px solid #FFFFFF;
          box-shadow:0 4px 12px rgba(15,23,42,0.28);
          transition:transform 0.2s ease;
          ${isSelected ? 'transform:scale(1.15);' : ''}
        "></span>
      </div>
    `,
    iconSize: [size + 18, size + 18],
    iconAnchor: [(size + 18) / 2, (size + 18) / 2],
  });
}