import React, { useState, useMemo } from 'react';
import CronBuilder from './components/CronBuilder';
import CronPreview from './components/CronPreview';
import PresetSelector from './components/PresetSelector';
import ReverseParser from './components/ReverseParser';
import { parseCron } from './utils/cronParser';
import './App.css';

function buildExpression(values) {
  const fields = ['minute', 'hour', 'dom', 'month', 'dow'];
  return fields.map(f => {
    const v = values[f];
    if (!v || v.mode === 'every') return '*';
    return v.value;
  }).join(' ');
}

function expressionToValues(expr) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length < 5) return null;
  const names = ['minute', 'hour', 'dom', 'month', 'dow'];
  const values = {};
  parts.slice(0, 5).forEach((part, i) => {
    if (part === '*') {
      values[names[i]] = { mode: 'every', value: '*' };
    } else if (part.startsWith('*/')) {
      values[names[i]] = { mode: 'step', value: part };
    } else if (part.includes('-') && !part.includes(',')) {
      values[names[i]] = { mode: 'range', value: part };
    } else {
      values[names[i]] = { mode: 'specific', value: part };
    }
  });
  return values;
}

export default function App() {
  const [values, setValues] = useState({
    minute: { mode: 'every', value: '*' },
    hour: { mode: 'every', value: '*' },
    dom: { mode: 'every', value: '*' },
    month: { mode: 'every', value: '*' },
    dow: { mode: 'every', value: '*' },
  });

  const [activeTab, setActiveTab] = useState('builder');

  const expression = useMemo(() => buildExpression(values), [values]);

  const handlePreset = (expr) => {
    const parsed = expressionToValues(expr);
    if (parsed) setValues(parsed);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Cron Expression Builder</h1>
        <p className="app-subtitle">Visually build and understand cron expressions</p>
      </header>

      <main className="app-main">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'builder' ? 'active' : ''}`}
            onClick={() => setActiveTab('builder')}
          >
            Visual Builder
          </button>
          <button
            className={`tab ${activeTab === 'reverse' ? 'active' : ''}`}
            onClick={() => setActiveTab('reverse')}
          >
            Reverse Parser
          </button>
        </div>

        {activeTab === 'builder' ? (
          <div className="builder-layout">
            <div className="builder-left">
              <PresetSelector onSelect={handlePreset} />
              <CronBuilder values={values} onChange={setValues} />
            </div>
            <div className="builder-right">
              <CronPreview expression={expression} />
            </div>
          </div>
        ) : (
          <ReverseParser />
        )}
      </main>

      <footer className="app-footer">
        <p>Cron Expression Builder &mdash; Built with React</p>
      </footer>
    </div>
  );
}
