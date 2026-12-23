// Les indices de jour commencent à lundi. Le champ minute couvre toute la journée.
function annotate(rows, zone = 'Europe/Paris') {
  const hourMs = 3600000, dayMs = 86400000;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, calendar: 'gregory', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  // À Paris depuis les débuts de Twitter, le décalage change à l'heure UTC ronde.
  // Pour les autres fuseaux, on vérifie le décalage à chaque nouvelle minute.
  const keyMs = zone === 'Europe/Paris' || zone === 'UTC' ? hourMs : 60000;
  let bucket, offset = 0, dateIndex, day, month, year, week, dow;
  for (const row of rows) {
    const key = Math.floor(row.t / keyMs);
    if (zone !== 'UTC' && key !== bucket) {
      bucket = key;
      const instant = bucket * keyMs, fields = {};
      for (const part of formatter.formatToParts(instant)) {
        if (part.type !== 'literal') fields[part.type] = Number(part.value);
      }
      offset = Date.UTC(fields.year, fields.month - 1, fields.day, fields.hour % 24, fields.minute) - instant;
    }
    const local = row.t + offset;
    const index = Math.floor(local / dayMs);
    if (index !== dateIndex) {
      dateIndex = index;
      const midnight = index * dayMs;
      const date = new Date(midnight);
      day = date.toISOString().slice(0, 10);
      month = day.slice(0, 7);
      year = date.getUTCFullYear();
      dow = (date.getUTCDay() + 6) % 7;
      // Le jeudi détermine l'année ISO, qui diffère parfois de l'année civile.
      const thursday = midnight + (3 - dow) * dayMs;
      const isoYear = new Date(thursday).getUTCFullYear();
      const isoWeek = 1 + Math.floor((thursday - Date.UTC(isoYear, 0, 1)) / (7 * dayMs));
      week = isoYear + '-W' + String(isoWeek).padStart(2, '0');
    }
    row.day = day;
    row.month = month;
    row.year = year;
    row.week = week;
    row.dow = dow;
    row.minute = Math.floor((local - index * dayMs) / 60000);
    row.hour = Math.floor(row.minute / 60);
  }
  return rows;
}

// Entrée triée de la plus ancienne à la plus récente, même après filtrage.
function summarize(rows) {
  const n = rows.length;
  const days = {}, weeks = {}, months = {}, years = {};
  const dows = Array(7).fill(0), hours = Array(24).fill(0), minutes = Array(1440).fill(0);
  const heat = Array.from({length: 7}, () => Array(24).fill(0));
  const hashtags = new Map(), handles = new Map();
  let post = 0, reply = 0, rt = 0, media = 0, link = 0;
  let maxGap = -1, gapEnd = 0;
  const likeValues = [], rtValues = [];
  let topLikes = null, topRts = null;
  const increment = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };
  const bump = (map, key) => { if (key) map.set(key, (map.get(key) || 0) + 1); };
  const normalize = value => String(value).trim().replace(/^[@#]/, '').normalize('NFC').toLowerCase();
  for (let i = 0; i < n; i++) {
    const row = rows[i];
    increment(days, row.day);
    increment(weeks, row.week);
    increment(months, row.month);
    increment(years, row.year);
    dows[row.dow]++;
    hours[row.hour]++;
    minutes[row.minute]++;
    heat[row.dow][row.hour]++;
    if (i > 0) {
      const ms = row.t - rows[i - 1].t;
      if (ms > maxGap) { maxGap = ms; gapEnd = i; }
    }
    if (row.kind === 'rt') { rt++; continue; }
    if (row.kind === 'reply') {
      reply++;
      if (row.to) bump(handles, normalize(row.to));
    } else post++;
    if (row.media) media++;
    if (row.link) link++;
    if (row.tags && row.tags.length) {
      // Un hashtag répété dans une seule publication ne compte qu'une fois.
      const once = new Set(row.tags.map(normalize));
      for (const key of once) bump(hashtags, key);
    }
    if (Number.isFinite(row.likes) && row.likes >= 0) {
      likeValues.push(row.likes);
      if (!topLikes || row.likes > topLikes.likes) topLikes = row;
    }
    if (Number.isFinite(row.rts) && row.rts >= 0) {
      rtValues.push(row.rts);
      if (!topRts || row.rts > topRts.rts) topRts = row;
    }
  }
  const authored = post + reply;
  function distribution(values, top) {
    const known = values.length, missing = authored - known;
    if (!known) return {known, missing, total: null, median: null, topShare: null, top: null};
    values.sort((a,b) => b - a);
    const total = values.reduce((sum, num) => sum + num, 0);
    const middle = Math.floor(known / 2);
    const median = known % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
    const k = Math.ceil(known / 100);
    let sum = 0;
    for (let i = 0; i < k; i++) sum += values[i];
    return {known, missing, total, median, topShare: total ? sum / total : null, top};
  }
  function ranked(map) {
    return Array.from(map, ([key, count]) => ({key, count}))
      .sort((a,b) => b.count - a.count || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  }
  function highest(counts) {
    let best = null;
    for (const key of Object.keys(counts)) {
      const count = counts[key];
      if (!best || count > best.count || (count === best.count && key < best.key)) best = {key, count};
    }
    return best;
  }
  // Fenêtres glissantes semi-ouvertes en temps écoulé, indépendantes du fuseau.
  function peak(duration) {
    let left = 0, first = 0, count = 0;
    for (let right = 0; right < n; right++) {
      while (rows[right].t - rows[left].t >= duration) left++;
      if (right + 1 - left > count) { first = left; count = right + 1 - left; }
    }
    return count ? {count, start: rows[first], end: rows[first + count - 1]} : null;
  }
  const dates = Object.keys(days).sort();
  const activeDays = dates.length, dayMs = 86400000;
  const spanDays = n ? 1 + (Date.parse(dates[activeDays - 1]) - Date.parse(dates[0])) / dayMs : 0;
  let runStart = 0, bestStart = 0, longest = 0, previous;
  for (let i = 0; i < activeDays; i++) {
    const date = Date.parse(dates[i]);
    if (date - previous !== dayMs) runStart = i;
    previous = date;
    if (i - runStart + 1 > longest) { bestStart = runStart; longest = i - runStart + 1; }
  }
  const streak = longest ? {count: longest, start: dates[bestStart], end: dates[bestStart + longest - 1]} : null;
  const silence = maxGap < 0 ? null : {ms: maxGap, start: rows[gapEnd - 1], end: rows[gapEnd]};
  return {
    n, post, reply, rt, authored, media, link, days, weeks, months, years,
    topDay: highest(days), topWeek: highest(weeks), topMonth: highest(months), topYear: highest(years),
    dows, hours, minutes, heat, likes: distribution(likeValues, topLikes), rts: distribution(rtValues, topRts),
    activeDays, spanDays, streak, silence,
    peak60: peak(3600000), peak24: peak(dayMs), peak7: peak(7 * dayMs),
    tags: ranked(hashtags), replies: ranked(handles)
  };
}

// Profils annuels. La longueur inclut les liens et les mentions tels qu'archivés.
function evolution(rows) {
  const profiles = new Map();
  for (const row of rows) {
    const year = row.year;
    if (!profiles.has(year)) {
      profiles.set(year, {
        year, n: 0, post: 0, reply: 0, rt: 0, night: 0, weekend: 0,
        days: new Set(), hours: Array(24).fill(0), likes: [], lengths: [], recipients: new Set()
      });
    }
    const p = profiles.get(year);
    p.n++;
    p.days.add(row.day);
    p.hours[row.hour]++;
    if (row.hour < 6) p.night++;
    if (row.dow >= 5) p.weekend++;
    if (row.kind === 'rt') { p.rt++; continue; }
    if (row.kind === 'reply') {
      p.reply++;
      const handle = (row.to || '').trim().replace(/^@/, '').normalize('NFC').toLowerCase();
      if (handle) p.recipients.add(handle);
    } else p.post++;
    if (Number.isFinite(row.likes) && row.likes >= 0) p.likes.push(row.likes);
    if (typeof row.text === 'string') {
      let length = 0;
      for (const point of row.text) length++;
      p.lengths.push(length);
    }
  }
  function median(values) {
    if (!values.length) return null;
    values.sort((a,b) => a - b);
    const mid = Math.floor(values.length / 2);
    return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
  }
  return Array.from(profiles.values()).sort((a,b) => a.year - b.year).map(p => ({
    year: p.year, n: p.n, post: p.post, reply: p.reply, rt: p.rt,
    activeDays: p.days.size, night: p.night, weekend: p.weekend,
    peakHour: p.hours.indexOf(Math.max(...p.hours)), medianLikes: median(p.likes),
    medianLength: median(p.lengths), distinctRecipients: p.recipients.size
  }));
}
