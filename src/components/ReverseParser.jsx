import React, { useState } from 'react';
import { describeCron, getNextExecutions } from '../utils/cronParser';

export default function ReverseParser() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);

  const handleParse = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    if (parts.length < 5 || parts.length > 6) {
      setResult({ error: 'Expected 5 fields: minute hour day-of-month month day-of-week' });
      return;
    }

    const description = describeCron(trimmed);
    const executions = getNextExecutions(trimmed, 10);
    setResult({ description, executions, expression: trimmed });
  };

  return (
    <div className="reverse-parser">
      <h3>Reverse Parser</h3>
      <p className="reverse-desc">Paste a cron expression to see what it means</p>
      <div className="reverse-input-row">
        <input
          type="text"
          className="reverse-input"
          placeholder="e.g. */5 9-17 * * 1-5"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleParse()}
        />
        <button className="parse-btn" onClick={handleParse}>Parse</button>
      </div>

      {result && (
        <div className="reverse-result">
          {result.error ? (
            <p className="error-msg">{result.error}</p>
          ) : (
            <>
              <p className="description">{result.description}</p>
              {result.executions.length > 0 && (
                <>
                  <h4>Next executions:</h4>
                  <ol className="executions-list">
                    {result.executions.slice(0, 5).map((d, i) => (
                      <li key={i}>
                        {d.toLocaleString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
