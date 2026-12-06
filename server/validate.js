'use strict';

const CHARACTERS = new Set([
  'ronaldo',
  'messi',
  'alisson',
  'kane',
  'salah',
  'mbappe',
  'haaland',
  'bellingham',
  'courtois',
  'martinez',
  'custom'
]);

const ROLES = new Set(['striker', 'goalie', 'alternate', 'both']);

const MODES = new Set(['both', 'math', 'spelling']);

const BLOCKED_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'cunt',
  'dick',
  'piss',
  'wanker',
  'bastard'
];

function graphemes(value) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(value), function (item) {
      return item.segment;
    });
  }
  return Array.from(value);
}

function cleanName(value) {
  if (typeof value !== 'string') {
    return { ok: false, error: 'name required' };
  }
  let name = value.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, ' ');
  name = name.replace(/\s+/g, ' ').trim();
  const length = graphemes(name).length;
  if (length < 2 || length > 24) {
    return { ok: false, error: 'name must be 2-24 characters' };
  }
  if (!/^[\p{L}\p{N}\p{M} '#_-]+$/u.test(name)) {
    return { ok: false, error: 'name contains unsupported characters' };
  }
  if (/https?:|www\.|@|\.com|\.net|\.org/i.test(name)) {
    return { ok: false, error: 'links and emails are not allowed' };
  }
  const lowered = name.toLowerCase().replace(/[^a-z]/g, '');
  for (const word of BLOCKED_WORDS) {
    if (lowered.includes(word)) {
      return { ok: false, error: 'name is not allowed' };
    }
  }
  return { ok: true, value: name };
}

function integer(value) {
  return Number.isInteger(value) ? value : null;
}

function validateScore(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'invalid score' };
  }
  const name = cleanName(payload.name);
  if (!name.ok) {
    return name;
  }
  if (!CHARACTERS.has(payload.character)) {
    return { ok: false, error: 'unknown character' };
  }
  if (!ROLES.has(payload.role)) {
    return { ok: false, error: 'unknown role' };
  }
  const mode = payload.mode === undefined ? 'both' : payload.mode;
  if (!MODES.has(mode)) {
    return { ok: false, error: 'unknown question mode' };
  }
  const score = integer(payload.score);
  const spelling = integer(payload.spelling);
  const duration = integer(payload.durationMs);
  if (score === null || score < 0 || score > 5) {
    return { ok: false, error: 'score out of range' };
  }
  if (spelling === null || spelling < 0 || spelling > score) {
    return { ok: false, error: 'spelling out of range' };
  }
  if (mode === 'both' && (spelling > 3 || score - spelling > 2)) {
    return { ok: false, error: 'score does not match the both mode' };
  }
  if (mode === 'spelling' && spelling !== score) {
    return { ok: false, error: 'score does not match the spelling mode' };
  }
  if (mode === 'math' && spelling !== 0) {
    return { ok: false, error: 'maths mode cannot have spelling answers' };
  }
  if (duration === null || duration < 1000 || duration > 120000) {
    return { ok: false, error: 'duration out of range' };
  }
  if (score > 0 && duration < score * 250) {
    return { ok: false, error: 'round times are not plausible' };
  }
  let clientId = '';
  if (typeof payload.clientId === 'string' && /^[a-zA-Z0-9_-]{8,64}$/.test(payload.clientId)) {
    clientId = payload.clientId;
  }
  return {
    ok: true,
    value: {
      name: name.value,
      character: payload.character,
      role: payload.role,
      mode: mode,
      score: score,
      spelling: spelling,
      durationMs: duration,
      clientId: clientId
    }
  };
}

module.exports = {
  CHARACTERS,
  ROLES,
  MODES,
  cleanName,
  validateScore
};
