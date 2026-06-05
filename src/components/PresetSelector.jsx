import React from 'react';
import { PRESETS } from '../utils/cronParser';

export default function PresetSelector({ onSelect }) {
  return (
    <div className="preset-selector">
      <h3>Common Presets</h3>
      <div className="preset-grid">
        {PRESETS.map((p, i) => (
          <button
            key={i}
            className="preset-btn"
            onClick={() => onSelect(p.value)}
            title={p.value}
          >
            <span className="preset-label">{p.label}</span>
            <span className="preset-value">{p.value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
