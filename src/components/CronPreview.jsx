import React, { useState } from 'react';
import { describeCron, getNextExecutions } from '../utils/cronParser';

export default function CronPreview({ expression }) {
  const [copied, setCopied] = useState(false);

  if (!expression) return null;

  const description = describeCron(expression);
  const executions = getNextExecutions(expression, 10);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(expression).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="cron-preview">
      <div className="expression-display">
        <code className="cron-expression">{expression}</code>
        <button className="copy-btn" onClick={copyToClipboard}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <p className="description">{description}</p>

      <h3>Next 10 Executions</h3>
      {executions.length > 0 ? (
        <ol className="executions-list">
          {executions.map((d, i) => (
            <li key={i}>
              {d.toLocaleString(undefined, {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </li>
          ))}
        </ol>
      ) : (
        <p className="no-executions">No upcoming executions found</p>
      )}
    </div>
  );
}
