import React from 'react';

const FIELD_CONFIG = [
  { name: 'minute', label: 'Minute', min: 0, max: 59 },
  { name: 'hour', label: 'Hour', min: 0, max: 23 },
  { name: 'dom', label: 'Day of Month', min: 1, max: 31 },
  { name: 'month', label: 'Month', min: 1, max: 12, names: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] },
  { name: 'dow', label: 'Day of Week', min: 0, max: 6, names: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] },
];

export default function CronBuilder({ values, onChange }) {
  const handleChange = (field, mode, value) => {
    onChange({ ...values, [field]: { mode, value } });
  };

  return (
    <div className="cron-builder">
      {FIELD_CONFIG.map(f => {
        const v = values[f.name] || { mode: 'every', value: '' };
        return (
          <div key={f.name} className="field-group">
            <label className="field-label">{f.label}</label>
            <div className="field-options">
              <label className="radio-option">
                <input
                  type="radio"
                  name={f.name}
                  checked={v.mode === 'every'}
                  onChange={() => handleChange(f.name, 'every', '*')}
                />
                Every
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name={f.name}
                  checked={v.mode === 'specific'}
                  onChange={() => handleChange(f.name, 'specific', String(f.min))}
                />
                Specific
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name={f.name}
                  checked={v.mode === 'range'}
                  onChange={() => handleChange(f.name, 'range', `${f.min}-${f.max}`)}
                />
                Range
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name={f.name}
                  checked={v.mode === 'step'}
                  onChange={() => handleChange(f.name, 'step', `*/1`)}
                />
                Every N
              </label>
            </div>

            {v.mode === 'specific' && (
              <select
                className="field-select"
                value={v.value}
                onChange={e => handleChange(f.name, 'specific', e.target.value)}
              >
                {Array.from({ length: f.max - f.min + 1 }, (_, i) => i + f.min).map(n => (
                  <option key={n} value={n}>
                    {f.names ? f.names[n - f.min] : n}
                  </option>
                ))}
              </select>
            )}

            {v.mode === 'range' && (
              <div className="range-inputs">
                <input
                  type="number"
                  min={f.min}
                  max={f.max}
                  value={v.value.split('-')[0] || f.min}
                  onChange={e => {
                    const end = v.value.split('-')[1] || f.max;
                    handleChange(f.name, 'range', `${e.target.value}-${end}`);
                  }}
                  className="field-input"
                />
                <span>to</span>
                <input
                  type="number"
                  min={f.min}
                  max={f.max}
                  value={v.value.split('-')[1] || f.max}
                  onChange={e => {
                    const start = v.value.split('-')[0] || f.min;
                    handleChange(f.name, 'range', `${start}-${e.target.value}`);
                  }}
                  className="field-input"
                />
              </div>
            )}

            {v.mode === 'step' && (
              <div className="step-input">
                <span>Every</span>
                <input
                  type="number"
                  min={1}
                  max={f.max}
                  value={v.value.replace('*/', '') || 1}
                  onChange={e => handleChange(f.name, 'step', `*/${e.target.value}`)}
                  className="field-input"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
