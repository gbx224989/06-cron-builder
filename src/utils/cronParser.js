const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function parseField(field, min, max, names) {
  const values = new Set();

  for (const part of field.split(',')) {
    if (part === '*') {
      for (let i = min; i <= max; i++) values.add(i);
      continue;
    }

    const stepMatch = part.match(/^\*\/(\d+)$/);
    if (stepMatch) {
      const step = parseInt(stepMatch[1]);
      for (let i = min; i <= max; i += step) values.add(i);
      continue;
    }

    const rangeMatch = part.match(/^(\d+)-(\d+)(?:\/(\d+))?$/);
    if (rangeMatch) {
      let start = parseInt(rangeMatch[1]);
      let end = parseInt(rangeMatch[2]);
      const step = rangeMatch[3] ? parseInt(rangeMatch[3]) : 1;
      for (let i = start; i <= end; i += step) values.add(i);
      continue;
    }

    const num = parseInt(part);
    if (!isNaN(num)) values.add(num);
  }

  return [...values].sort((a, b) => a - b);
}

export function parseCron(expr) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length < 5 || parts.length > 6) {
    return { error: 'Invalid cron expression: expected 5 fields (minute hour day-of-month month day-of-week)' };
  }

  const [minute, hour, dom, month, dow] = parts;

  const parsed = {
    minute: parseField(minute, 0, 59),
    hour: parseField(hour, 0, 23),
    dom: parseField(dom, 1, 31),
    month: parseField(month, 1, 12),
    dow: parseField(dow, 0, 6),
    raw: { minute, hour, dom, month, dow },
  };

  return parsed;
}

export function describeCron(expr) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length < 5) return 'Invalid cron expression';

  const [minute, hour, dom, month, dow] = parts;
  let desc = 'At ';

  // Time part
  if (minute === '*' && hour === '*') {
    desc += 'every minute';
  } else if (minute === '*' && hour !== '*') {
    desc += `every minute past hour ${hour}`;
  } else if (minute !== '*' && hour === '*') {
    desc += `minute ${minute}`;
  } else {
    const h = hour.padStart(2, '0');
    const m = minute.padStart(2, '0');
    desc += `${h}:${m}`;
  }

  // Day of month
  if (dom !== '*') {
    desc += ` on day-of-month ${dom}`;
  }

  // Month
  if (month !== '*') {
    const monthNames = month.split(',').map(m => {
      const idx = parseInt(m) - 1;
      return MONTHS[idx] || m;
    });
    desc += ` in ${monthNames.join(', ')}`;
  }

  // Day of week
  if (dow !== '*') {
    const dayNames = dow.split(',').map(d => {
      const idx = parseInt(d);
      return DAYS[idx] || d;
    });
    desc += ` on ${dayNames.join(', ')}`;
  }

  return desc;
}

export function getNextExecutions(expr, count = 10) {
  const parsed = parseCron(expr);
  if (parsed.error) return [];

  const results = [];
  const now = new Date();
  let current = new Date(now);
  current.setSeconds(0, 0);
  current.setMinutes(current.getMinutes() + 1);

  const maxIterations = 525960; // ~1 year in minutes
  let iterations = 0;

  while (results.length < count && iterations < maxIterations) {
    const m = current.getMinutes();
    const h = current.getHours();
    const d = current.getDate();
    const mo = current.getMonth() + 1;
    const dw = current.getDay();

    if (
      parsed.minute.includes(m) &&
      parsed.hour.includes(h) &&
      parsed.dom.includes(d) &&
      parsed.month.includes(mo) &&
      parsed.dow.includes(dw)
    ) {
      results.push(new Date(current));
    }

    current.setMinutes(current.getMinutes() + 1);
    iterations++;
  }

  return results;
}

export const PRESETS = [
  { label: 'Every minute', value: '* * * * *' },
  { label: 'Every 5 minutes', value: '*/5 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Daily at midnight', value: '0 0 * * *' },
  { label: 'Daily at 6:00 AM', value: '0 6 * * *' },
  { label: 'Weekdays at 9:00 AM', value: '0 9 * * 1-5' },
  { label: 'Weekly (Sunday midnight)', value: '0 0 * * 0' },
  { label: 'Monthly (1st at midnight)', value: '0 0 1 * *' },
  { label: 'Every 15 minutes', value: '*/15 * * * *' },
  { label: 'Every 6 hours', value: '0 */6 * * *' },
];
