(function () {
  'use strict';

  const Data = window.FootballData;
  const Questions = window.PenaltyQuestions;
  const Art = window.PenaltyArt;
  const Sound = window.PenaltyAudio;

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const hudEl = document.getElementById('hud');
  const questionEl = document.getElementById('question');
  const overlayEl = document.getElementById('overlay');
  const overlayHomeButton = document.getElementById('overlay-home');
  const bannerEl = document.getElementById('banner');
  const bannerKickerEl = document.getElementById('banner-kicker');
  const bannerTitleEl = document.getElementById('banner-title');
  const bannerSubEl = document.getElementById('banner-sub');
  const flashEl = document.getElementById('flash');
  const liveEl = document.getElementById('live');
  const roleCalloutEl = document.getElementById('role-callout');
  const commentaryEl = document.getElementById('commentary');
  const commentaryTextEl = document.getElementById('commentary-text');
  const celebrationEl = document.getElementById('celebration-pop');
  const homeButton = document.getElementById('btn-home');
  const soundButton = document.getElementById('btn-sound');
  const pauseButton = document.getElementById('btn-pause');
  const timerRingEl = document.getElementById('hud-timer');
  const timerRingFillEl = document.getElementById('timer-ring-fill');
  const timerValueEl = document.getElementById('timer-value');
  const hudRoleEl = document.getElementById('hud-role');
  const hudNameEl = document.getElementById('hud-name');
  const hudMetaEl = document.getElementById('hud-meta');
  const hudPipsEl = document.getElementById('hud-pips');
  const hudCorrectEl = document.getElementById('hud-correct');
  const hudStreakEl = document.getElementById('hud-streak');
  const questionTypeEl = document.getElementById('question-type');
  const questionRoundEl = document.getElementById('question-round');
  const questionPromptEl = document.getElementById('question-prompt');
  const questionChoicesEl = document.getElementById('question-choices');
  const questionClockEl = document.getElementById('question-clock');
  const timerFillEl = document.getElementById('timer-fill');
  const aimEl = document.getElementById('aim');
  const aimGridEl = document.getElementById('aim-grid');
  const aimTrailEl = document.getElementById('aim-trail');
  const aimKickerEl = document.getElementById('aim-kicker');
  const aimClockEl = document.getElementById('aim-clock');
  const aimTitleEl = document.getElementById('aim-title');
  const aimSubEl = document.getElementById('aim-sub');
  const aimFillEl = document.getElementById('aim-fill');
  const aimScoutEl = document.getElementById('aim-scout');
  const aimPowersEl = document.getElementById('aim-powers');
  const aimPanelEl = document.querySelector('.aim-panel');

  const CHARACTERS = Data.CHARACTERS;
  const ROLES = Data.ROLES;
  const PLAY_ROLES = Data.PLAY_ROLES;
  const QUESTION_MODES = Data.QUESTION_MODES;
  const VENUES = Data.VENUES;
  const GEAR = Data.GEAR;
  const POWER_UPS = Data.POWER_UPS;
  const CUP_STAGES = Data.CUP_STAGES;
  const CUSTOM_OPTIONS = Data.CUSTOM_OPTIONS;
  const ACHIEVEMENTS = Data.ACHIEVEMENTS;
  const CELEBRATIONS = Data.CELEBRATIONS;
  const RIVALS = Data.RIVALS;
  const ROUNDS = Data.ROUNDS;
  const GEAR_BY_ID = {};
  const VENUE_BY_ID = {};
  GEAR.forEach(function (item) {
    GEAR_BY_ID[item.id] = item;
  });
  VENUES.forEach(function (item) {
    VENUE_BY_ID[item.id] = item;
  });
  const AIM_ZONES = [
    {
      id: 'left-high',
      x: 0.18,
      y: 0.28,
      side: 'left',
      height: 'high',
      label: 'LEFT HIGH',
      goalieLabel: 'LEFT UP',
      arrow: '↖'
    },
    {
      id: 'center-high',
      x: 0.5,
      y: 0.28,
      side: 'center',
      height: 'high',
      label: 'HIGH',
      goalieLabel: 'UP',
      arrow: '↑'
    },
    {
      id: 'right-high',
      x: 0.82,
      y: 0.28,
      side: 'right',
      height: 'high',
      label: 'RIGHT HIGH',
      goalieLabel: 'RIGHT UP',
      arrow: '↗'
    },
    {
      id: 'left-low',
      x: 0.18,
      y: 0.72,
      side: 'left',
      height: 'low',
      label: 'LEFT LOW',
      goalieLabel: 'LEFT',
      arrow: '←'
    },
    { id: 'center-low', x: 0.5, y: 0.72, side: 'center', height: 'low', label: 'LOW', goalieLabel: 'STAY', arrow: '•' },
    {
      id: 'right-low',
      x: 0.82,
      y: 0.72,
      side: 'right',
      height: 'low',
      label: 'RIGHT LOW',
      goalieLabel: 'RIGHT',
      arrow: '→'
    }
  ];
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, width, height, radius) {
      const r = Math.max(0, Math.min(radius, width / 2, height / 2));
      this.moveTo(x + r, y);
      this.arcTo(x + width, y, x + width, y + height, r);
      this.arcTo(x + width, y + height, x, y + height, r);
      this.arcTo(x, y + height, x, y, r);
      this.arcTo(x, y, x + width, y, r);
      this.closePath();
      return this;
    };
  }

  const AIM_ZONE_BY_ID = {};
  AIM_ZONES.forEach(function (zone) {
    AIM_ZONE_BY_ID[zone.id] = zone;
  });
  const TIME_LIMIT = Data.TIME_LIMIT;
  const AIM_SECONDS = 5;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 18;
  const RESOLVE_SECONDS = 2.6;
  const IMPACT_SECONDS = 0.86;
  const NAME_KEY = 'penalty-heroes-name';
  const CHARACTER_KEY = 'penalty-heroes-character';
  const ROLE_KEY = 'penalty-heroes-role';
  const MODE_KEY = 'penalty-heroes-mode';
  const VENUE_KEY = 'penalty-heroes-venue';
  const COMMENTARY_KEY = 'penalty-heroes-commentary';
  const PROFILE_KEY = 'penalty-heroes-profile-v1';
  const CLIENT_KEY = 'penalty-heroes-client';
  const PENDING_KEY = 'penalty-heroes-pending';
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let viewWidth = window.innerWidth;
  let viewHeight = window.innerHeight;
  let dpr = 1;
  let lastFrame = performance.now();
  let audioPrimed = false;
  let roleCalloutTimer = null;
  let commentaryHideTimer = null;
  let celebrationHideTimer = null;
  let lastSpokenAt = 0;

  function readStorage(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {}
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function seededRandom(seed) {
    let state = seed >>> 0;
    return function () {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function dateKeyOffset(days) {
    return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  }

  function weekdayShort(dateKey) {
    const date = new Date(dateKey + 'T12:00:00Z');
    return date.toLocaleDateString(undefined, { weekday: 'short' });
  }

  function currentWeekNumber() {
    const date = new Date();
    const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const day = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    return Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
  }

  function currentWeekKey() {
    const date = new Date();
    const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const day = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - day);
    const year = utc.getUTCFullYear();
    return year + '-W' + String(currentWeekNumber()).padStart(2, '0');
  }

  function divisionForScore(score) {
    if (score >= 5) return 'Champions';
    if (score === 4) return 'Gold';
    if (score === 3) return 'Silver';
    if (score === 2) return 'Bronze';
    return 'Prospect';
  }

  function defaultStats() {
    return {
      goals: 0,
      saves: 0,
      perfects: 0,
      matches: 0,
      trickHits: 0,
      scoutHits: 0,
      coinsEarned: 0,
      trickPerfects: 0
    };
  }

  function defaultProfile() {
    return {
      coins: 0,
      gearOwned: ['classic'],
      gear: 'classic',
      trophies: 0,
      bestStreak: 0,
      cupWins: 0,
      custom: null,
      stats: defaultStats(),
      achievements: [],
      heroXp: {},
      celebration: 'fist-pump',
      squad: null,
      rivalsBeaten: [],
      dailyStreak: 0,
      lastDailyDate: '',
      dailyHistory: [],
      trickBest: 0,
      duelWins: 0,
      weeklyBonusWeek: ''
    };
  }

  function defaultCreatorDraft() {
    return {
      name: 'Your Player',
      number: 10,
      skin: CUSTOM_OPTIONS.skins[2].value,
      hairColour: CUSTOM_OPTIONS.hairColours[0].value,
      hairStyle: 'short',
      kitId: CUSTOM_OPTIONS.kits[1].value
    };
  }

  function normaliseCustomDraft(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }
    const def = defaultCreatorDraft();
    const name =
      String(raw.name || def.name)
        .trim()
        .slice(0, 18) || def.name;
    const numberValue = Number.isInteger(raw.number) ? raw.number : Number.parseInt(raw.number, 10);
    const skin = CUSTOM_OPTIONS.skins.some(function (item) {
      return item.value === raw.skin;
    })
      ? raw.skin
      : def.skin;
    const hairColour = CUSTOM_OPTIONS.hairColours.some(function (item) {
      return item.value === raw.hairColour;
    })
      ? raw.hairColour
      : def.hairColour;
    const hairStyle = CUSTOM_OPTIONS.hairStyles.some(function (item) {
      return item.value === raw.hairStyle;
    })
      ? raw.hairStyle
      : def.hairStyle;
    const kitId = CUSTOM_OPTIONS.kits.some(function (item) {
      return item.value === raw.kitId;
    })
      ? raw.kitId
      : def.kitId;
    return {
      name: name,
      number: Number.isFinite(numberValue) ? Math.max(1, Math.min(99, Math.round(numberValue))) : def.number,
      skin: skin,
      hairColour: hairColour,
      hairStyle: hairStyle,
      kitId: kitId
    };
  }

  function loadProfile() {
    const base = defaultProfile();
    const raw = readStorage(PROFILE_KEY, '');
    if (!raw) {
      return base;
    }
    let stored;
    try {
      stored = JSON.parse(raw);
    } catch (error) {
      return base;
    }
    if (!stored || typeof stored !== 'object') {
      return base;
    }
    const owned = Array.isArray(stored.gearOwned)
      ? stored.gearOwned.filter(function (id) {
          return Boolean(GEAR_BY_ID[id]);
        })
      : [];
    if (owned.indexOf('classic') < 0) {
      owned.unshift('classic');
    }
    const gear = owned.indexOf(stored.gear) >= 0 ? stored.gear : 'classic';
    const coins = Math.max(0, Math.min(9999999, Math.floor(Number(stored.coins) || 0)));
    const trophies = Math.max(0, Math.floor(Number(stored.trophies) || 0));
    const bestStreak = Math.max(0, Math.floor(Number(stored.bestStreak) || 0));
    const cupWins = Math.max(0, Math.floor(Number(stored.cupWins) || 0));
    const stats = defaultStats();
    if (stored.stats && typeof stored.stats === 'object') {
      Object.keys(stats).forEach(function (key) {
        stats[key] = Math.max(0, Math.floor(Number(stored.stats[key]) || 0));
      });
    }
    const achievements = Array.isArray(stored.achievements)
      ? stored.achievements.filter(function (id) {
          return (
            typeof id === 'string' &&
            ACHIEVEMENTS.some(function (def) {
              return def.id === id;
            })
          );
        })
      : [];
    const heroXp = {};
    if (stored.heroXp && typeof stored.heroXp === 'object') {
      Object.keys(stored.heroXp).forEach(function (id) {
        const xp = Math.max(0, Math.floor(Number(stored.heroXp[id]) || 0));
        if (xp > 0) {
          heroXp[id] = xp;
        }
      });
    }
    const celebration = CELEBRATIONS.some(function (item) {
      return item.id === stored.celebration;
    })
      ? stored.celebration
      : 'fist-pump';
    const squad =
      stored.squad &&
      typeof stored.squad === 'object' &&
      typeof stored.squad.striker === 'string' &&
      typeof stored.squad.goalie === 'string'
        ? { striker: stored.squad.striker, goalie: stored.squad.goalie }
        : null;
    const rivalsBeaten = Array.isArray(stored.rivalsBeaten)
      ? stored.rivalsBeaten.filter(function (id) {
          return RIVALS.some(function (rival) {
            return rival.id === id;
          });
        })
      : [];
    const dailyHistory = Array.isArray(stored.dailyHistory)
      ? stored.dailyHistory
          .filter(function (date) {
            return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
          })
          .slice(-30)
      : [];
    return {
      coins: coins,
      gearOwned: owned,
      gear: gear,
      trophies: trophies,
      bestStreak: bestStreak,
      cupWins: cupWins,
      custom: normaliseCustomDraft(stored.custom),
      stats: stats,
      achievements: achievements,
      heroXp: heroXp,
      celebration: celebration,
      squad: squad,
      rivalsBeaten: rivalsBeaten,
      dailyStreak: Math.max(0, Math.floor(Number(stored.dailyStreak) || 0)),
      lastDailyDate: typeof stored.lastDailyDate === 'string' ? stored.lastDailyDate : '',
      dailyHistory: dailyHistory,
      trickBest: Math.max(0, Math.floor(Number(stored.trickBest) || 0)),
      duelWins: Math.max(0, Math.floor(Number(stored.duelWins) || 0)),
      weeklyBonusWeek: typeof stored.weeklyBonusWeek === 'string' ? stored.weeklyBonusWeek : ''
    };
  }

  let profile = loadProfile();

  function saveProfile() {
    writeStorage(PROFILE_KEY, JSON.stringify(profile));
  }

  function achievementValue(def) {
    if (def.metric === 'cupWins') {
      return profile.cupWins;
    }
    if (def.metric === 'bestStreak') {
      return profile.bestStreak;
    }
    if (def.metric === 'dailyStreak') {
      return profile.dailyStreak;
    }
    if (def.metric === 'rivalsBeaten') {
      return profile.rivalsBeaten.length;
    }
    if (def.metric === 'duelWins') {
      return profile.duelWins;
    }
    if (def.metric === 'profileLevel') {
      return profileLevel();
    }
    return Math.max(0, Math.floor(Number(profile.stats[def.metric]) || 0));
  }

  function checkAchievements() {
    const unlocked = [];
    let changed = true;
    while (changed) {
      changed = false;
      ACHIEVEMENTS.forEach(function (def) {
        if (profile.achievements.indexOf(def.id) >= 0) {
          return;
        }
        if (achievementValue(def) >= def.target) {
          profile.achievements.push(def.id);
          profile.coins += def.reward;
          profile.stats.coinsEarned += def.reward;
          state.matchCoins += def.reward;
          unlocked.push(def);
          changed = true;
        }
      });
    }
    if (unlocked.length) {
      saveProfile();
      const names = unlocked
        .map(function (def) {
          return def.name;
        })
        .join(', ');
      commentarySay('Achievement unlocked: ' + names + '!', { priority: true });
      unlocked.forEach(function (def) {
        announce('Achievement unlocked: ' + def.name + '. +' + def.reward + ' coins.');
      });
    }
    return unlocked;
  }

  function bumpStat(key, amount) {
    if (!profile.stats || profile.stats[key] === undefined) {
      return;
    }
    profile.stats[key] = Math.max(0, Math.floor(profile.stats[key] + (amount || 1)));
  }

  function awardHeroXp(heroId, amount) {
    const gain = Math.max(0, Math.round(Number(amount) || 0));
    if (!gain || !heroId) {
      return;
    }
    const before = heroLevelFor(heroId);
    profile.heroXp[heroId] = heroXpFor(heroId) + gain;
    const after = heroLevelFor(heroId);
    saveProfile();
    if (after > before) {
      commentarySay('Level up! ' + characterById(heroId).name + ' is now level ' + after + '.', { priority: true });
    }
  }

  function celebrationUnlocked(item) {
    return profileLevel() >= item.level;
  }

  function equippedGear() {
    return GEAR_BY_ID[profile.gear] || GEAR[0];
  }

  function customCharacterFromDraft(draft) {
    const safe = normaliseCustomDraft(draft);
    if (!safe) {
      return null;
    }
    const skin =
      CUSTOM_OPTIONS.skins.find(function (item) {
        return item.value === safe.skin;
      }) || CUSTOM_OPTIONS.skins[0];
    const kit =
      CUSTOM_OPTIONS.kits.find(function (item) {
        return item.value === safe.kitId;
      }) || CUSTOM_OPTIONS.kits[0];
    return {
      id: 'custom',
      name: safe.name,
      shortName: safe.name,
      country: 'Your team',
      code: 'YOU',
      number: safe.number,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Homegrown',
      tagline: 'Built in Football School.',
      skin: skin.value,
      skinShade: skin.shade,
      hair: safe.hairColour,
      hairStyle: safe.hairStyle,
      kit: kit.kit,
      kitAlt: kit.kitAlt,
      accent: kit.accent,
      shorts: kit.kitAlt,
      socks: kit.kit,
      boots: '#f4f5f7',
      gloves: '#f4f6f8'
    };
  }

  function customPlaceholder() {
    return {
      id: 'custom',
      name: 'Custom player',
      shortName: 'Custom',
      country: 'Your team',
      code: 'YOU',
      number: 10,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Homegrown',
      tagline: 'A Football School original.',
      skin: '#c98a5b',
      skinShade: '#a66f46',
      hair: '#1a1210',
      hairStyle: 'short',
      kit: '#1b3f9e',
      kitAlt: '#f4f6f8',
      accent: '#ff6b4a',
      shorts: '#f4f6f8',
      socks: '#1b3f9e',
      boots: '#f4f5f7',
      gloves: '#f4f6f8'
    };
  }

  function allCharacters() {
    const list = CHARACTERS.slice();
    if (profile.custom) {
      const custom = customCharacterFromDraft(profile.custom);
      if (custom) {
        list.push(custom);
      }
    }
    return list;
  }

  function characterById(id) {
    const list = allCharacters();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) {
        return list[i];
      }
    }
    if (id === 'custom') {
      return customPlaceholder();
    }
    return CHARACTERS[0];
  }

  function opponentFor(character) {
    const baseIndex = CHARACTERS.findIndex(function (item) {
      return item.id === character.id;
    });
    if (baseIndex >= 0) {
      return CHARACTERS[(baseIndex + 3) % CHARACTERS.length];
    }
    const hash = String(character.id)
      .split('')
      .reduce(function (total, letter) {
        return total + letter.charCodeAt(0);
      }, 0);
    return CHARACTERS[hash % CHARACTERS.length];
  }

  function activeOpponent(character) {
    if (state.duel && state.duel.active) {
      const otherIndex = 1 - state.duel.turn;
      return characterById(state.duel.heroes[otherIndex] || state.duel.heroes[0]);
    }
    if (state.rivalId && characterExists(state.rivalId)) {
      return characterById(state.rivalId);
    }
    return opponentFor(character);
  }

  function characterExists(id) {
    return allCharacters().some(function (character) {
      return character.id === id;
    });
  }

  function squadCharacter(slot) {
    const id = profile.squad ? profile.squad[slot] : '';
    if (id && characterExists(id)) {
      return characterById(id);
    }
    return characterById(slot === 'goalie' ? 'alisson' : 'ronaldo');
  }

  function heroXpFor(id) {
    return Math.max(0, Math.floor(Number(profile.heroXp[id]) || 0));
  }

  function heroLevelFor(id) {
    return Math.min(20, 1 + Math.floor(heroXpFor(id) / 100));
  }

  function profileLevel() {
    const total = Object.keys(profile.heroXp).reduce(function (sum, id) {
      return sum + Math.max(0, Number(profile.heroXp[id]) || 0);
    }, 0);
    return Math.min(25, 1 + Math.floor(total / 150));
  }

  const savedCharacter = readStorage(CHARACTER_KEY, '');
  const requestedCharacter = savedCharacter || CHARACTERS[0].id;
  const savedPlayRole = readStorage(ROLE_KEY, '');
  const normalisedPlayRole = savedPlayRole === 'both' ? 'alternate' : savedPlayRole;
  const initialPlayRole = PLAY_ROLES[normalisedPlayRole] ? normalisedPlayRole : 'striker';
  const initialRole = initialPlayRole === 'alternate' ? 'striker' : initialPlayRole;
  if (!profile.squad || !characterExists(profile.squad.striker) || !characterExists(profile.squad.goalie)) {
    const requested =
      requestedCharacter === 'custom' && !profile.custom ? CHARACTERS[0] : characterById(requestedCharacter);
    const defaultStriker =
      initialPlayRole === 'goalie'
        ? CHARACTERS.find(function (item) {
            return item.role === 'striker';
          }) || CHARACTERS[0]
        : requested;
    const defaultGoalie =
      initialPlayRole === 'goalie'
        ? requested
        : CHARACTERS.find(function (item) {
            return item.role === 'goalie';
          }) || CHARACTERS[0];
    profile.squad = { striker: defaultStriker.id, goalie: defaultGoalie.id };
    saveProfile();
  }
  const initialSquadSlot = initialPlayRole === 'goalie' ? 'goalie' : 'striker';
  const initialCharacter = squadCharacter(initialSquadSlot);
  const savedMode = readStorage(MODE_KEY, '');
  const initialQuestionMode = QUESTION_MODES[savedMode] ? savedMode : 'both';
  const savedVenue = readStorage(VENUE_KEY, '');
  const initialVenueId = VENUE_BY_ID[savedVenue] ? savedVenue : VENUES[0].id;
  const initialCommentary = readStorage(COMMENTARY_KEY, '1') !== '0';

  const state = {
    mode: 'boot',
    role: initialRole,
    playRole: initialPlayRole,
    questionMode: initialQuestionMode,
    character: initialCharacter,
    squadSlot: initialSquadSlot,
    playerName: readStorage(NAME_KEY, ''),
    commentary: initialCommentary,
    daily: null,
    dailyReturn: null,
    duel: null,
    duelReturn: null,
    rivalId: null,
    rivalResult: null,
    rivalReturn: null,
    trickMode: false,
    trickReturn: null,
    trickShots: 0,
    trickHits: 0,
    trickTarget: null,
    trickBest: profile.trickBest,
    celebration: profile.celebration,
    shareCardData: '',
    venueId: initialVenueId,
    venue: VENUE_BY_ID[initialVenueId] || VENUES[0],
    streak: 0,
    bestStreakRun: 0,
    matchCoins: 0,
    weeklyBonusAwarded: false,
    scoutHits: 0,
    powerCards: { slow: 0, wall: 0, magnet: 0 },
    aimLimit: AIM_SECONDS * 1000,
    aimMagnet: false,
    wall: null,
    bonusTarget: null,
    scoutZone: null,
    roundBonus: null,
    cup: null,
    creatorDraft: null,
    rounds: [],
    roundIndex: 0,
    round: null,
    phase: 'idle',
    correct: 0,
    spellingCorrect: 0,
    spellingTotal: 0,
    mathCorrect: 0,
    mathTotal: 0,
    selected: null,
    outcome: null,
    totalMs: 0,
    answerElapsed: 0,
    aimStart: 0,
    aimZone: null,
    aimDrag: null,
    aimLayout: null,
    roundLimit: TIME_LIMIT,
    roundStart: 0,
    resolveStart: 0,
    impactDone: false,
    kickSoundPlayed: false,
    ripple: null,
    particles: [],
    shake: 0,
    paused: false,
    pausedAt: 0,
    roundResults: [],
    bannerUntil: 0,
    overlayReturn: 'title',
    submitted: false,
    skippedSave: false,
    savedRank: null,
    saving: false,
    saveError: '',
    win: false,
    time: 0
  };

  function playerCharacter() {
    const base = state.character;
    const gear = equippedGear();
    return Object.assign({}, base, {
      boots: gear.bootColor || base.boots,
      gloves: gear.gloveColor || base.gloves
    });
  }

  function gearCoinBonus(role) {
    const gear = equippedGear();
    return role === 'goalie' ? gear.goalieBonus : gear.strikerBonus;
  }

  function awardCoins(amount) {
    const gain = Math.max(0, Math.round(Number(amount) || 0));
    if (!gain) {
      return 0;
    }
    profile.coins += gain;
    profile.stats.coinsEarned += gain;
    state.matchCoins += gain;
    saveProfile();
    checkAchievements();
    return gain;
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewWidth = Math.max(320, window.innerWidth);
    viewHeight = Math.max(320, window.innerHeight);
    canvas.width = Math.round(viewWidth * dpr);
    canvas.height = Math.round(viewHeight * dpr);
    canvas.style.width = viewWidth + 'px';
    canvas.style.height = viewHeight + 'px';
  }

  function announce(message) {
    liveEl.textContent = '';
    window.setTimeout(function () {
      liveEl.textContent = message;
    }, 30);
  }

  function formatTime(ms) {
    const seconds = Math.max(0, ms) / 1000;
    return seconds.toFixed(1) + 's';
  }

  function clientId() {
    let id = readStorage(CLIENT_KEY, '');
    if (!id) {
      id = 'p' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      writeStorage(CLIENT_KEY, id);
    }
    return id;
  }

  function showBanner(kicker, title, sub, kind, duration) {
    bannerKickerEl.textContent = kicker || '';
    bannerTitleEl.textContent = title || '';
    bannerSubEl.textContent = sub || '';
    bannerEl.classList.remove('is-good', 'is-bad', 'is-neutral');
    bannerEl.classList.add(kind || 'is-neutral');
    bannerEl.classList.add('is-on');
    state.bannerUntil = performance.now() + (duration || 1500);
  }

  function hideBanner() {
    bannerEl.classList.remove('is-on');
    state.bannerUntil = 0;
  }

  function triggerFlash() {
    flashEl.classList.remove('is-on');
    void flashEl.offsetWidth;
    flashEl.classList.add('is-on');
    window.setTimeout(function () {
      flashEl.classList.remove('is-on');
    }, 460);
  }

  function hideCommentary() {
    if (commentaryEl) {
      commentaryEl.classList.add('is-hidden');
    }
    if (commentaryHideTimer) {
      window.clearTimeout(commentaryHideTimer);
      commentaryHideTimer = null;
    }
  }

  function commentarySay(text, options) {
    const opts = options || {};
    if (!text || !state.commentary) {
      return;
    }
    if (commentaryTextEl) {
      commentaryTextEl.textContent = text;
      commentaryEl.classList.remove('is-hidden');
      commentaryEl.classList.remove('is-fresh');
      void commentaryEl.offsetWidth;
      commentaryEl.classList.add('is-fresh');
      if (commentaryHideTimer) {
        window.clearTimeout(commentaryHideTimer);
      }
      commentaryHideTimer = window.setTimeout(function () {
        commentaryEl.classList.add('is-hidden');
        commentaryHideTimer = null;
      }, opts.duration || 3000);
    }
    if (Sound.isMuted() || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      return;
    }
    const now = performance.now();
    if (!opts.priority && now - lastSpokenAt < 750) {
      return;
    }
    try {
      const utterance = new SpeechSynthesisUtterance(String(text).replace(/[!?]+/g, '.'));
      utterance.rate = 1.03;
      utterance.pitch = 1.08;
      utterance.volume = 0.92;
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find(function (item) {
          return /^en-GB/i.test(item.lang);
        }) ||
        voices.find(function (item) {
          return /^en[-_]/i.test(item.lang);
        });
      if (voice) {
        utterance.voice = voice;
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      lastSpokenAt = now;
    } catch (error) {}
  }

  function hideCelebration() {
    if (celebrationEl) {
      celebrationEl.classList.add('is-hidden');
      celebrationEl.classList.remove('is-pop');
    }
    if (celebrationHideTimer) {
      window.clearTimeout(celebrationHideTimer);
      celebrationHideTimer = null;
    }
  }

  function showCelebration() {
    if (!celebrationEl) {
      return;
    }
    const chosen =
      CELEBRATIONS.find(function (item) {
        return item.id === profile.celebration;
      }) || CELEBRATIONS[0];
    const celebration = celebrationUnlocked(chosen) ? chosen : CELEBRATIONS[0];
    celebrationEl.textContent = celebration.text;
    celebrationEl.classList.remove('is-hidden');
    celebrationEl.classList.remove('is-pop');
    void celebrationEl.offsetWidth;
    celebrationEl.classList.add('is-pop');
    if (celebrationHideTimer) {
      window.clearTimeout(celebrationHideTimer);
    }
    celebrationHideTimer = window.setTimeout(function () {
      celebrationEl.classList.add('is-hidden');
      celebrationEl.classList.remove('is-pop');
      celebrationHideTimer = null;
    }, 1500);
  }

  function showRoleCallout() {
    if (!roleCalloutEl || state.mode !== 'match') {
      return;
    }
    const striker = state.role === 'striker';
    roleCalloutEl.textContent = striker ? 'STRIKE!' : 'KEEPER!';
    roleCalloutEl.classList.remove('is-hidden');
    roleCalloutEl.classList.add('is-visible');
    roleCalloutEl.classList.toggle('is-striker', striker);
    roleCalloutEl.classList.toggle('is-goalie', !striker);
    roleCalloutEl.classList.remove('is-pop');
    void roleCalloutEl.offsetWidth;
    roleCalloutEl.classList.add('is-pop');
    if (roleCalloutTimer) {
      window.clearTimeout(roleCalloutTimer);
    }
    roleCalloutTimer = window.setTimeout(function () {
      roleCalloutEl.classList.remove('is-pop');
    }, 900);
  }

  function hideRoleCallout() {
    if (!roleCalloutEl) {
      return;
    }
    roleCalloutEl.classList.add('is-hidden');
    roleCalloutEl.classList.remove('is-visible', 'is-striker', 'is-goalie', 'is-pop');
    if (roleCalloutTimer) {
      window.clearTimeout(roleCalloutTimer);
      roleCalloutTimer = null;
    }
  }

  function setHudVisible(visible) {
    hudEl.classList.toggle('is-hidden', !visible);
  }

  function updateSoundUi() {
    const muted = Sound.isMuted();
    document.body.classList.toggle('is-muted', muted);
    soundButton.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    const chip = document.querySelector('.sound-chip');
    if (chip) {
      chip.classList.toggle('is-muted', muted);
      chip.textContent = muted ? 'Sound off' : 'Sound on';
      chip.setAttribute('aria-pressed', String(!muted));
    }
  }

  function updateHud() {
    const role = ROLES[state.role];
    hudRoleEl.textContent = role.label;
    hudNameEl.textContent = state.character.name;
    hudMetaEl.textContent =
      state.character.country +
      ' · #' +
      state.character.number +
      (state.cup && state.cup.active ? ' · Cup ' + CUP_STAGES[state.cup.stage].short : '') +
      (state.duel && state.duel.active ? ' · ' + state.duel.names[state.duel.turn] : '') +
      (state.rivalId ? ' · Rival ' + characterById(state.rivalId).shortName : '') +
      (state.trickMode ? ' · Trick Shots' : '');
    hudCorrectEl.textContent = String(state.correct);
    if (hudStreakEl) {
      if (state.streak >= 2) {
        hudStreakEl.textContent = 'x' + state.streak;
        hudStreakEl.classList.remove('is-hidden');
        hudStreakEl.classList.toggle('is-hot', state.streak >= 3);
        hudStreakEl.setAttribute('aria-label', state.streak + ' answer streak');
      } else {
        hudStreakEl.classList.add('is-hidden');
        hudStreakEl.classList.remove('is-hot');
        hudStreakEl.removeAttribute('aria-label');
      }
    }
    hudPipsEl.innerHTML = '';
    for (let i = 0; i < ROUNDS; i += 1) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      const result = state.roundResults[i];
      if (result) {
        pip.classList.add(result.correct ? 'is-success' : 'is-fail');
      } else if (
        i === state.roundIndex &&
        (state.phase === 'question' || state.phase === 'resolve' || (state.trickMode && state.phase === 'aim'))
      ) {
        pip.classList.add('is-current');
      }
      pip.setAttribute('role', 'img');
      pip.setAttribute(
        'aria-label',
        'Round ' + (i + 1) + (result ? (result.correct ? ': correct' : ': missed') : ': waiting')
      );
      hudPipsEl.appendChild(pip);
    }
  }

  function updateTimerUi(now) {
    const active = state.phase === 'question';
    const aiming = state.phase === 'aim' && state.aimStart;
    const total = aiming ? state.aimLimit : state.roundLimit;
    const startedAt = aiming ? state.aimStart : state.roundStart;
    const elapsed = active || aiming ? Math.max(0, (state.paused ? state.pausedAt : now) - startedAt) : total;
    const remaining = Math.max(0, total - elapsed);
    const fraction = clamp(remaining / total, 0, 1);
    timerRingFillEl.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    timerRingFillEl.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - fraction));
    timerValueEl.textContent = String(Math.ceil(remaining / 1000));
    const urgent = (active || aiming) && remaining <= (aiming ? 1500 : 3000);
    timerRingEl.classList.toggle('is-urgent', urgent);
    timerFillEl.style.transform = 'scaleX(' + (active ? fraction : 0) + ')';
    timerFillEl.classList.toggle('is-urgent', urgent);
    const shown = active || aiming ? remaining : state.answerElapsed || 0;
    if (!aiming) {
      questionClockEl.textContent = (shown / 1000).toFixed(1) + 's';
      questionClockEl.classList.toggle('is-urgent', urgent);
    }
  }

  function buildQuestion(round, index) {
    questionTypeEl.textContent = round.typeLabel.toUpperCase();
    questionRoundEl.textContent = 'Round ' + (index + 1) + ' of ' + ROUNDS;
    questionPromptEl.textContent = round.prompt;
    questionPromptEl.classList.toggle('is-maths', round.type === 'math');
    questionChoicesEl.innerHTML = '';
    round.choices.forEach(function (choice, choiceIndex) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.dataset.index = String(choiceIndex);
      button.setAttribute('aria-label', 'Answer ' + 'ABC'[choiceIndex] + ': ' + choice);
      button.innerHTML =
        '<span class="choice-key">' +
        'ABC'[choiceIndex] +
        '</span><span class="choice-text">' +
        escapeHtml(choice) +
        '</span>';
      questionChoicesEl.appendChild(button);
    });
    questionEl.classList.remove('is-hidden');
    timerFillEl.style.transform = 'scaleX(1)';
    timerFillEl.classList.remove('is-urgent');
    questionClockEl.classList.remove('is-urgent');
    timerRingEl.classList.remove('is-urgent');
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
  }

  function setChoiceStates(selectedIndex, timedOut) {
    const buttons = questionChoicesEl.querySelectorAll('.choice');
    const correctIndex = state.round ? state.round.correctIndex : -1;
    buttons.forEach(function (button) {
      const index = Number(button.dataset.index);
      button.disabled = true;
      if (index === correctIndex) {
        button.classList.add('is-correct');
      } else if (index === selectedIndex) {
        button.classList.add('is-wrong');
      } else {
        button.classList.add('is-dim');
      }
      if (timedOut && index !== correctIndex) {
        button.classList.add('is-dim');
      }
    });
  }

  function incrementRoundTotals(type, correct) {
    if (type === 'spelling') {
      state.spellingTotal += 1;
      if (correct) {
        state.spellingCorrect += 1;
      }
    } else {
      state.mathTotal += 1;
      if (correct) {
        state.mathCorrect += 1;
      }
    }
  }

  function zoneLabel(zone) {
    return state.role === 'goalie' ? zone.goalieLabel : zone.label;
  }

  function randomAimZone() {
    return AIM_ZONES[Math.floor(Math.random() * AIM_ZONES.length)];
  }

  function aimInstruction() {
    return state.role === 'goalie' ? 'Left, centre or right · up or stay.' : 'Left, centre or right · high or low.';
  }

  function buildOutcome(success, reason, zoneId) {
    const zone = AIM_ZONE_BY_ID[zoneId] || randomAimZone();
    const side = zone.side === 'left' ? -1 : zone.side === 'right' ? 1 : 0;
    let kind;
    let nx = zone.x;
    let ny = zone.y;
    let keeperDive = 0;
    let keeperJump = false;

    if (state.role === 'striker') {
      if (reason === 'timeout') {
        const outside = side || (Math.random() < 0.5 ? -1 : 1);
        kind = 'wide';
        nx = outside > 0 ? 1.12 : -0.12;
        ny = zone.height === 'high' ? 0.3 : 0.68;
        keeperDive = outside;
      } else if (success) {
        kind = 'goal';
        keeperDive = side === 0 ? (Math.random() < 0.5 ? -1 : 1) : -side;
      } else {
        kind = 'save';
        keeperDive = side;
        keeperJump = side === 0 && zone.height === 'high';
      }
    } else if (reason === 'timeout' || !success) {
      kind = 'goal';
      keeperDive = side === 0 ? (Math.random() < 0.5 ? -1 : 1) : -side;
    } else {
      kind = 'save';
      keeperDive = side;
      keeperJump = side === 0 && zone.height === 'high';
    }

    return {
      success: success,
      kind: kind,
      reason: reason,
      zone: zone.id,
      nx: nx,
      ny: ny,
      keeperDive: keeperDive,
      keeperJump: keeperJump,
      deflect: keeperDive || (Math.random() < 0.5 ? -1 : 1),
      curve: (Math.random() - 0.5) * 0.36 + (state.venue.wind || 0),
      side: side
    };
  }

  function isZoneBlocked(zoneId) {
    return Boolean(state.wall && !state.wall.broken && state.wall.zones.indexOf(zoneId) >= 0);
  }

  function unblockedAimZones() {
    return AIM_ZONES.filter(function (zone) {
      return !isZoneBlocked(zone.id);
    });
  }

  function defaultAimZoneId() {
    const open = unblockedAimZones();
    const centre = open.find(function (zone) {
      return zone.id === 'center-low';
    });
    return (centre || open[0] || AIM_ZONES[0]).id;
  }

  function aimPromptDefault() {
    if (state.wall && !state.wall.broken) {
      const labels = state.wall.zones
        .map(function (id) {
          return AIM_ZONE_BY_ID[id] ? AIM_ZONE_BY_ID[id].label : id;
        })
        .join(' and ');
      return 'The wall blocks ' + labels + '. Pick a corner or use Wall Breaker.';
    }
    return aimInstruction();
  }

  function pickWallCharacters() {
    const opponent = activeOpponent(state.character);
    const pool = CHARACTERS.filter(function (character) {
      return character.id !== state.character.id && character.id !== opponent.id;
    });
    const start = (state.roundIndex * 3 + state.character.id.length) % pool.length;
    return [0, 1, 2].map(function (offset) {
      return pool[(start + offset * 3) % pool.length].id;
    });
  }

  function setupAimExtras() {
    state.wall = null;
    const wallRound =
      state.playRole === 'alternate' ? state.roundIndex === 2 : state.roundIndex === 1 || state.roundIndex === 3;
    if (state.role === 'striker' && wallRound) {
      const side = Math.random() < 0.5 ? 'left-low' : 'right-low';
      const fullWall = state.roundIndex >= 2;
      state.wall = {
        zones: fullWall ? ['left-low', 'center-low', 'right-low'] : ['center-low', side],
        broken: false,
        characters: pickWallCharacters()
      };
    }
    const open = unblockedAimZones();
    const opponent = activeOpponent(state.character);
    const scout =
      open[hashString(opponent.id + ':' + state.role + ':' + state.roundIndex) % open.length] ||
      open[0] ||
      AIM_ZONES[0];
    state.scoutZone = scout.id;
    const scoutLabel = zoneLabel(scout).toLowerCase();
    state.scoutText =
      state.role === 'goalie'
        ? escapeHtml(opponent.name) + ' loves the ' + escapeHtml(scoutLabel) + ' zone. Save there for bonus coins.'
        : escapeHtml(opponent.name) + ' is slow to the ' + escapeHtml(scoutLabel) + ' zone. Hit it for bonus coins.';
    const bonusPool = open.filter(function (zone) {
      return zone.id !== scout.id;
    });
    state.bonusTarget = (bonusPool[Math.floor(Math.random() * bonusPool.length)] || scout).id;
  }

  function grantPowerCard() {
    const keys = ['slow', 'magnet', 'wall'];
    const id = keys[Math.floor(Math.random() * keys.length)];
    state.powerCards[id] += 1;
    if (state.phase === 'aim') {
      renderAimPowers();
    }
  }

  function renderAimPowers() {
    const ids = Object.keys(state.powerCards).filter(function (id) {
      return state.powerCards[id] > 0;
    });
    if (!ids.length) {
      aimPowersEl.innerHTML = '';
      aimPowersEl.classList.add('is-hidden');
      return;
    }
    aimPowersEl.innerHTML = ids
      .map(function (id) {
        const power = POWER_UPS[id];
        return (
          '<button class="power-card" type="button" data-power="' +
          id +
          '" title="' +
          escapeHtml(power.description) +
          '">' +
          '<span class="power-card-name">' +
          escapeHtml(power.name) +
          '</span>' +
          '<span class="power-card-count">x' +
          state.powerCards[id] +
          '</span>' +
          '</button>'
        );
      })
      .join('');
    aimPowersEl.classList.remove('is-hidden');
  }

  function renderAimGrid() {
    aimGridEl.innerHTML = AIM_ZONES.map(function (zone) {
      const label = zoneLabel(zone);
      const blocked = isZoneBlocked(zone.id);
      const classes = ['aim-zone'];
      if (blocked) {
        classes.push('is-blocked');
      }
      if (zone.id === state.scoutZone) {
        classes.push('is-scouted');
      }
      if (zone.id === state.bonusTarget) {
        classes.push('is-bonus');
      }
      let badges = '';
      if (blocked) {
        badges += '<span class="aim-zone-badge aim-zone-badge--wall">WALL</span>';
      }
      if (zone.id === state.scoutZone) {
        badges += '<span class="aim-zone-badge aim-zone-badge--scout">SCOUT</span>';
      }
      if (zone.id === state.bonusTarget) {
        badges += '<span class="aim-zone-badge aim-zone-badge--bonus">+10</span>';
      }
      const aria =
        'Aim ' +
        label +
        (blocked ? ', blocked by the wall' : '') +
        (zone.id === state.scoutZone ? ', scout target' : '') +
        (zone.id === state.bonusTarget ? ', trick-shot target' : '');
      return (
        '<button class="' +
        classes.join(' ') +
        '" type="button" data-zone="' +
        zone.id +
        '" aria-label="' +
        escapeHtml(aria) +
        '">' +
        badges +
        '<span class="aim-zone-arrow" aria-hidden="true">' +
        zone.arrow +
        '</span>' +
        '<span class="aim-zone-label">' +
        escapeHtml(label) +
        '</span>' +
        '</button>'
      );
    }).join('');
  }

  function positionAimGrid(layout) {
    const goal = layout.goal;
    const insetX = Math.max(4, goal.w * 0.03);
    const insetY = Math.max(4, goal.h * 0.07);
    aimGridEl.style.left = goal.x + insetX + 'px';
    aimGridEl.style.top = goal.y + insetY + 'px';
    aimGridEl.style.width = Math.max(30, goal.w - insetX * 2) + 'px';
    aimGridEl.style.height = Math.max(24, goal.h - insetY * 2) + 'px';
  }

  function updateAimUi(now) {
    if (state.phase !== 'aim') {
      return;
    }
    const elapsed = Math.max(0, (state.paused ? state.pausedAt : now) - state.aimStart);
    const remaining = Math.max(0, state.aimLimit - elapsed);
    const fraction = clamp(remaining / state.aimLimit, 0, 1);
    aimClockEl.textContent = (remaining / 1000).toFixed(1) + 's';
    aimFillEl.style.transform = 'scaleX(' + fraction + ')';
    aimClockEl.classList.toggle('is-urgent', remaining <= 1500);
    aimFillEl.classList.toggle('is-urgent', remaining <= 1500);
  }

  function resetAimTrail() {
    aimTrailEl.classList.remove('is-visible');
    aimTrailEl.style.width = '0px';
  }

  function highlightAimZone(zoneId) {
    const buttons = aimGridEl.querySelectorAll('.aim-zone');
    buttons.forEach(function (button) {
      button.classList.toggle('is-target', button.dataset.zone === zoneId);
    });
    if (zoneId) {
      const zone = AIM_ZONE_BY_ID[zoneId];
      if (isZoneBlocked(zoneId)) {
        aimSubEl.textContent = 'The wall is in the way. Pick a corner or use Wall Breaker.';
        return;
      }
      if (state.role === 'goalie') {
        if (zone.id === 'center-low') {
          aimSubEl.textContent = 'Release to stay in the middle.';
        } else if (zone.id === 'center-high') {
          aimSubEl.textContent = 'Release to jump up.';
        } else {
          aimSubEl.textContent = 'Release to dive ' + zoneLabel(zone).toLowerCase() + '.';
        }
      } else {
        aimSubEl.textContent = 'Release to shoot ' + zoneLabel(zone).toLowerCase() + '.';
      }
    } else {
      aimSubEl.textContent = aimPromptDefault();
    }
  }

  function zoneAtPoint(x, y) {
    const rect = aimGridEl.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      return null;
    }
    const col = Math.min(2, Math.max(0, Math.floor((x - rect.left) / (rect.width / 3))));
    const row = Math.min(1, Math.max(0, Math.floor((y - rect.top) / (rect.height / 2))));
    return AIM_ZONES[row * 3 + col].id;
  }

  function zoneFromSwipe(dx, dy) {
    if (Math.abs(dx) < Math.abs(dy) * 0.3) {
      return dy < 0 ? 'center-high' : 'center-low';
    }
    const horizontal = dx < 0 ? 'left' : 'right';
    const vertical = dy < 0 ? 'high' : 'low';
    return horizontal + '-' + vertical;
  }

  function showAim() {
    state.aimLayout = null;
    state.aimStart = performance.now();
    state.aimLimit = state.trickMode ? 4000 : AIM_SECONDS * 1000;
    state.aimMagnet = false;
    state.roundBonus = null;
    hideBanner();
    questionEl.classList.add('is-hidden');
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    if (state.trickMode) {
      state.wall = null;
      state.scoutZone = null;
      state.bonusTarget = state.trickTarget;
      state.powerCards = { slow: 0, wall: 0, magnet: 0 };
    } else {
      setupAimExtras();
    }
    aimEl.classList.toggle('is-goalie', state.role === 'goalie');
    aimEl.classList.toggle('is-wall', Boolean(state.wall));
    aimEl.classList.remove('is-magnet');
    aimEl.classList.remove('is-hidden');
    aimKickerEl.textContent = state.trickMode ? 'TRICK SHOT ' + (state.trickShots + 1) + ' OF 5' : 'CORRECT!';
    if (state.trickMode) {
      aimTitleEl.textContent = 'Hit the gold target';
      aimSubEl.textContent = 'No questions this time. Flick or tap the +10 zone.';
    } else {
      aimTitleEl.textContent = state.role === 'goalie' ? 'Swipe or tap where to dive' : 'Swipe or tap where to shoot';
      aimSubEl.textContent = aimPromptDefault();
    }
    aimClockEl.classList.remove('is-urgent');
    aimFillEl.classList.remove('is-urgent');
    if (state.trickMode) {
      aimScoutEl.classList.add('is-hidden');
    } else {
      aimScoutEl.innerHTML = '<span class="aim-scout-tag">SCOUT</span>' + state.scoutText;
      aimScoutEl.classList.remove('is-hidden');
    }
    renderAimGrid();
    renderAimPowers();
    const aimPanelRect = aimPanelEl ? aimPanelEl.getBoundingClientRect() : null;
    const layout = computeMatchLayout(aimPanelRect ? aimPanelRect.top - 8 : null);
    state.aimLayout = layout;
    state.phase = 'aim';
    updateTimerUi(state.aimStart);
    state.aimZone = null;
    state.aimDrag = null;
    state.outcome = null;
    positionAimGrid(layout);
    resetAimTrail();
    updateAimUi(performance.now());
    announce(
      state.trickMode
        ? 'Trick shot ' + (state.trickShots + 1) + ' of 5. Hit the gold target.'
        : 'Correct. Swipe or tap a zone to ' + (state.role === 'goalie' ? 'make the save.' : 'shoot.')
    );
  }

  function hideAim() {
    aimEl.classList.add('is-hidden');
    aimEl.classList.remove('is-goalie');
    aimEl.classList.remove('is-wall');
    aimEl.classList.remove('is-magnet');
    aimGridEl.innerHTML = '';
    aimPowersEl.innerHTML = '';
    aimPowersEl.classList.add('is-hidden');
    aimScoutEl.classList.add('is-hidden');
    resetAimTrail();
    state.aimDrag = null;
  }

  function usePower(powerId) {
    if (state.phase !== 'aim' || !state.powerCards[powerId] || state.powerCards[powerId] <= 0) {
      return;
    }
    state.powerCards[powerId] -= 1;
    if (powerId === 'slow') {
      state.aimLimit += 3000;
      aimSubEl.textContent = 'Slow-Mo! Three extra seconds to aim.';
    } else if (powerId === 'magnet') {
      state.aimMagnet = true;
      awardCoins(5);
      aimEl.classList.add('is-magnet');
      aimSubEl.textContent = 'Magnet Ball! The shot will bend. +5 coins.';
    } else if (powerId === 'wall') {
      if (state.wall && !state.wall.broken) {
        state.wall.broken = true;
        aimEl.classList.remove('is-wall');
        renderAimGrid();
        aimSubEl.textContent = 'Wall Breaker! The defenders are scattered.';
      } else {
        awardCoins(5);
        aimSubEl.textContent = 'No wall here. +5 coins instead.';
      }
    }
    Sound.correct();
    renderAimPowers();
    updateAimUi(performance.now());
    announce(POWER_UPS[powerId].name + ' used.');
  }

  function resolveAim(zoneId) {
    if (state.phase !== 'aim') {
      return;
    }
    const zone = AIM_ZONE_BY_ID[zoneId] || AIM_ZONE_BY_ID[defaultAimZoneId()];
    if (isZoneBlocked(zone.id)) {
      aimGridEl.classList.add('is-shaking');
      window.setTimeout(function () {
        aimGridEl.classList.remove('is-shaking');
      }, 420);
      aimSubEl.textContent = 'The wall blocks that! Pick a corner or use Wall Breaker.';
      Sound.catchBall();
      return;
    }
    const now = performance.now();
    state.aimZone = zone.id;
    if (state.trickMode) {
      const hit = zone.id === state.trickTarget;
      state.trickShots += 1;
      if (hit) {
        state.trickHits += 1;
        state.correct = state.trickHits;
      }
      state.roundResults.push({ correct: hit, type: 'trick', elapsed: 0 });
      state.roundBonus = { trick: hit, scout: false };
      state.outcome = hit ? buildOutcome(true, 'answer', zone.id) : buildOutcome(false, 'answer', zone.id);
      state.phase = 'resolve';
      state.resolveStart = now;
      state.impactDone = false;
      state.kickSoundPlayed = false;
      hideAim();
      updateHud();
      updateTimerUi(now);
      Sound.click();
      return;
    }
    state.roundBonus = {
      trick: zone.id === state.bonusTarget,
      scout: zone.id === state.scoutZone
    };
    state.outcome = buildOutcome(true, 'answer', zone.id);
    if (state.aimMagnet) {
      state.outcome.curve += 0.42;
    }
    state.phase = 'resolve';
    state.resolveStart = now;
    state.impactDone = false;
    state.kickSoundPlayed = false;
    hideAim();
    updateTimerUi(now);
    Sound.click();
    announce('Aim set: ' + zoneLabel(zone) + '.');
  }

  function onAimPointerDown(event) {
    if (state.phase !== 'aim' || state.paused) {
      return;
    }
    if (event.target && event.target.closest && event.target.closest('[data-power]')) {
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    event.preventDefault();
    const target = event.target && event.target.closest ? event.target.closest('.aim-zone') : null;
    state.aimDrag = {
      id: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      x: event.clientX,
      y: event.clientY,
      startZone: target ? target.dataset.zone : null
    };
    try {
      aimEl.setPointerCapture(event.pointerId);
    } catch (error) {}
    resetAimTrail();
  }

  function onAimPointerMove(event) {
    const drag = state.aimDrag;
    if (!drag || event.pointerId !== drag.id || state.phase !== 'aim') {
      return;
    }
    event.preventDefault();
    drag.x = event.clientX;
    drag.y = event.clientY;
    const dx = drag.x - drag.sx;
    const dy = drag.y - drag.sy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > 6) {
      aimTrailEl.style.left = drag.sx + 'px';
      aimTrailEl.style.top = drag.sy + 'px';
      aimTrailEl.style.width = distance + 'px';
      aimTrailEl.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180) / Math.PI + 'deg)';
      aimTrailEl.classList.add('is-visible');
      const pointZone = zoneAtPoint(event.clientX, event.clientY);
      const zone = pointZone || (distance > 22 ? zoneFromSwipe(dx, dy) : drag.startZone) || null;
      highlightAimZone(zone);
    } else if (drag.startZone) {
      highlightAimZone(drag.startZone);
    }
  }

  function onAimPointerUp(event) {
    const drag = state.aimDrag;
    if (!drag || event.pointerId !== drag.id) {
      return;
    }
    event.preventDefault();
    const dx = event.clientX - drag.sx;
    const dy = event.clientY - drag.sy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    let zone = zoneAtPoint(event.clientX, event.clientY);
    if (!zone && distance >= 22) {
      zone = zoneFromSwipe(dx, dy);
    }
    if (!zone && drag.startZone) {
      zone = drag.startZone;
    }
    state.aimDrag = null;
    resetAimTrail();
    if (zone) {
      resolveAim(zone);
    } else {
      highlightAimZone(null);
    }
  }

  function onAimPointerCancel() {
    state.aimDrag = null;
    resetAimTrail();
    if (state.phase === 'aim') {
      highlightAimZone(null);
    }
  }

  function openQuestion(index) {
    hideAim();
    state.aimLayout = null;
    state.aimStart = 0;
    state.aimZone = null;
    state.aimDrag = null;
    state.aimMagnet = false;
    state.aimLimit = AIM_SECONDS * 1000;
    state.wall = null;
    state.bonusTarget = null;
    state.scoutZone = null;
    state.roundBonus = null;
    state.roundIndex = index;
    state.round = state.rounds[index];
    state.role = state.playRole === 'alternate' ? (index % 2 === 0 ? 'striker' : 'goalie') : state.playRole;
    state.character =
      state.duel && state.duel.active ? characterById(state.duel.heroes[state.duel.turn]) : squadCharacter(state.role);
    state.phase = 'question';
    state.selected = null;
    state.outcome = null;
    state.answerElapsed = 0;
    state.impactDone = false;
    state.kickSoundPlayed = false;
    state.ripple = null;
    state.particles.length = 0;
    state.shake = 0;
    state.roundStart = performance.now();
    state.roundLimit = TIME_LIMIT;
    buildQuestion(state.round, index);
    updateHud();
    showRoleCallout();
    updateTimerUi(performance.now());
    showBanner(
      (state.cup && state.cup.active ? CUP_STAGES[state.cup.stage].short + ' · ' : '') +
        'Round ' +
        (index + 1) +
        ' of ' +
        ROUNDS,
      state.round.typeLabel,
      state.role === 'striker'
        ? 'Answer fast, then flick to bury the penalty.'
        : 'Answer fast, then flick to make the save.',
      'is-neutral',
      1000
    );
    announce('Round ' + (index + 1) + '. ' + state.round.typeLabel + '. ' + state.round.prompt);
    if (index === 0) {
      commentarySay('Round one. ' + state.round.typeLabel + '. Go!', { priority: true });
    } else if (state.playRole === 'alternate' && index === 1) {
      commentarySay('Now ' + state.character.name + ' takes over in goal!');
    }
  }

  function showDuelSetup() {
    const p1 = squadCharacter('striker');
    const p2 = opponentFor(p1);
    const html =
      '' +
      '<div class="panel duel-panel">' +
      '  <p class="panel-kicker">Friend Duel</p>' +
      '  <h2 class="result-heading">Pass and play</h2>' +
      '  <p class="result-sub">Two players take turns on this device. Both play as strikers with the same question mode and stadium. Highest score wins; ties go to the faster total answer time.</p>' +
      '  <div class="duel-setup">' +
      '    <label class="score-label" for="duel-p1">Player 1</label>' +
      '    <input id="duel-p1" class="score-input" type="text" maxlength="18" value="' +
      escapeHtml(state.playerName || 'Player 1') +
      '" autocomplete="off">' +
      '    <div class="duel-hero"><span class="duel-dot" style="background:' +
      p1.kit +
      '"></span>' +
      escapeHtml(p1.name) +
      '</div>' +
      '    <label class="score-label" for="duel-p2">Player 2</label>' +
      '    <input id="duel-p2" class="score-input" type="text" maxlength="18" value="Player 2" autocomplete="off">' +
      '    <div class="duel-hero"><span class="duel-dot" style="background:' +
      p2.kit +
      '"></span>' +
      escapeHtml(p2.name) +
      '</div>' +
      '  </div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="duel-start">Start Player 1</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="arcade-return">Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'duel-setup' });
  }

  function startDuel() {
    clearModeState('duel');
    const p1Input = document.getElementById('duel-p1');
    const p2Input = document.getElementById('duel-p2');
    const name1 = (p1Input ? p1Input.value : '').trim().slice(0, 18) || 'Player 1';
    const name2 = (p2Input ? p2Input.value : '').trim().slice(0, 18) || 'Player 2';
    const p1 = squadCharacter('striker');
    const p2 = opponentFor(p1);
    if (!state.duelReturn) {
      state.duelReturn = {
        playRole: state.playRole,
        questionMode: state.questionMode,
        venueId: state.venueId,
        squadSlot: state.squadSlot
      };
    }
    state.duel = {
      active: true,
      turn: 0,
      names: [name1, name2],
      heroes: [p1.id, p2.id],
      role: 'striker',
      results: [],
      complete: false
    };
    state.playRole = 'striker';
    state.role = 'striker';
    state.squadSlot = 'striker';
    state.character = p1;
    state.cup = null;
    state.daily = null;
    state.dailyReturn = null;
    state.rivalId = null;
    state.rivalResult = null;
    state.rivalReturn = null;
    state.trickMode = false;
    hideOverlay();
    startMatch();
    commentarySay(name1 + ' versus ' + name2 + '! ' + name1 + ' starts.', { priority: true });
  }

  function showDuelHandoff(result) {
    const nextName = state.duel.names[1];
    const html =
      '' +
      '<div class="panel duel-panel">' +
      '  <p class="panel-kicker">Friend Duel · Player 1</p>' +
      '  <h2 class="result-heading">' +
      escapeHtml(result.name) +
      ' scores</h2>' +
      '  <p class="result-sub">' +
      escapeHtml(result.name) +
      ' answered <strong>' +
      result.correct +
      '/5</strong> in <strong>' +
      formatTime(result.totalMs) +
      '</strong>. Pass the device to <strong>' +
      escapeHtml(nextName) +
      '</strong>.</p>' +
      '  <div class="duel-scoreline"><span>' +
      escapeHtml(result.name) +
      '</span><strong>' +
      result.correct +
      '/5</strong><em>' +
      formatTime(result.totalMs) +
      '</em></div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="duel-next">Start ' +
      escapeHtml(nextName) +
      '</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="title">Quit to team sheet</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'duel-handoff' });
  }

  function showDuelFinal() {
    const a = state.duel.results[0];
    const b = state.duel.results[1];
    let winner = null;
    if (a.correct !== b.correct) {
      winner = a.correct > b.correct ? a : b;
    } else if (a.totalMs !== b.totalMs) {
      winner = a.totalMs < b.totalMs ? a : b;
    }
    if (winner) {
      profile.duelWins += 1;
      saveProfile();
      checkAchievements();
    }
    const html =
      '' +
      '<div class="panel duel-panel">' +
      '  <p class="panel-kicker">Friend Duel · Full time</p>' +
      '  <div class="ribbon ' +
      (winner ? 'is-gold' : '') +
      '">' +
      (winner ? escapeHtml(winner.name) + ' wins!' : 'Draw!') +
      '</div>' +
      '  <h2 class="result-heading">' +
      (winner ? 'What a duel!' : 'Honours even!') +
      '</h2>' +
      '  <div class="duel-results">' +
      '    <div class="duel-result-card ' +
      (winner === a ? 'is-winner' : '') +
      '"><span>' +
      escapeHtml(a.name) +
      '</span><strong>' +
      a.correct +
      '/5</strong><em>' +
      formatTime(a.totalMs) +
      '</em></div>' +
      '    <div class="duel-result-card ' +
      (winner === b ? 'is-winner' : '') +
      '"><span>' +
      escapeHtml(b.name) +
      '</span><strong>' +
      b.correct +
      '/5</strong><em>' +
      formatTime(b.totalMs) +
      '</em></div>' +
      '  </div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="duel-again">Duel again</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="title">Back to team sheet</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'duel-final' });
    announce(winner ? winner.name + ' wins the duel!' : 'The duel is a draw!');
  }

  function startRival(rivalId) {
    clearModeState('rival');
    const rival = RIVALS.find(function (item) {
      return item.id === rivalId;
    });
    if (!rival) {
      return;
    }
    const index = RIVALS.indexOf(rival);
    if (index > 0 && profile.rivalsBeaten.indexOf(RIVALS[index - 1].id) < 0) {
      return;
    }
    if (!state.rivalReturn) {
      state.rivalReturn = {
        playRole: state.playRole,
        questionMode: state.questionMode,
        venueId: state.venueId,
        squadSlot: state.squadSlot
      };
    }
    state.rivalId = rival.id;
    state.rivalResult = null;
    state.daily = null;
    state.dailyReturn = null;
    state.duel = null;
    state.playRole = 'striker';
    state.role = 'striker';
    state.squadSlot = 'striker';
    state.character = squadCharacter('striker');
    state.cup = null;
    state.daily = null;
    state.duel = null;
    state.trickMode = false;
    hideOverlay();
    startMatch();
    commentarySay(rival.name + ': ' + rival.taunt, { priority: true });
  }

  function startDaily() {
    clearModeState('daily');
    const date = todayKey();
    if (!state.dailyReturn) {
      state.dailyReturn = {
        playRole: state.playRole,
        questionMode: state.questionMode,
        venueId: state.venueId,
        squadSlot: state.squadSlot
      };
    }
    state.daily = {
      date: date,
      newDay: profile.dailyHistory.indexOf(date) < 0,
      rewarded: false
    };
    state.playRole = 'striker';
    state.role = 'striker';
    state.squadSlot = 'striker';
    state.character = squadCharacter('striker');
    state.questionMode = 'both';
    const venue = VENUES[hashString('daily-venue:' + date) % VENUES.length];
    state.venueId = venue.id;
    state.venue = venue;
    state.cup = null;
    state.duel = null;
    state.rivalId = null;
    state.rivalResult = null;
    state.rivalReturn = null;
    state.trickMode = false;
    hideOverlay();
    startMatch();
    commentarySay('Daily Challenge! Same questions for everyone today.', { priority: true });
  }

  function startTrickRound() {
    state.roundIndex = state.trickShots;
    state.phase = 'aim';
    state.aimLayout = null;
    state.aimStart = 0;
    state.aimZone = null;
    state.aimDrag = null;
    state.aimMagnet = false;
    state.aimLimit = 4000;
    state.wall = null;
    state.scoutZone = null;
    state.roundBonus = null;
    state.bonusTarget = null;
    state.outcome = null;
    state.selected = null;
    state.trickTarget = AIM_ZONES[Math.floor(Math.random() * AIM_ZONES.length)].id;
    state.bonusTarget = state.trickTarget;
    questionEl.classList.add('is-hidden');
    updateHud();
    updateTimerUi(performance.now());
    showRoleCallout();
    showAim();
    announce('Trick shot ' + (state.trickShots + 1) + ' of 5. Hit the target.');
  }

  function startTrickShots() {
    if (state.playerName) {
      writeStorage(NAME_KEY, state.playerName);
    }
    clearModeState('trick');
    if (!state.trickReturn) {
      state.trickReturn = {
        playRole: state.playRole,
        questionMode: state.questionMode,
        venueId: state.venueId,
        squadSlot: state.squadSlot
      };
    }
    state.trickMode = true;
    state.trickShots = 0;
    state.trickHits = 0;
    state.trickTarget = null;
    state.playRole = 'striker';
    state.role = 'striker';
    state.squadSlot = 'striker';
    state.character = squadCharacter('striker');
    state.mode = 'match';
    state.phase = 'aim';
    state.rounds = [];
    state.roundIndex = 0;
    state.round = null;
    state.correct = 0;
    state.spellingCorrect = 0;
    state.spellingTotal = 0;
    state.mathCorrect = 0;
    state.mathTotal = 0;
    state.totalMs = 0;
    state.matchCoins = 0;
    state.weeklyBonusAwarded = false;
    state.streak = 0;
    state.bestStreakRun = 0;
    state.trickHits = 0;
    state.roundResults = [];
    state.particles = [];
    state.ripple = null;
    state.paused = false;
    state.cup = null;
    state.daily = null;
    state.dailyReturn = null;
    state.duel = null;
    state.rivalId = null;
    state.rivalResult = null;
    state.rivalReturn = null;
    state.squadSlot = 'striker';
    hideOverlay();
    hideBanner();
    setHudVisible(true);
    updateSoundUi();
    Sound.ensure();
    Sound.startMusic('match');
    updateHud();
    startTrickRound();
    commentarySay('Trick Shots! Hit every gold target.', { priority: true });
  }

  function finishTrickShots() {
    state.mode = 'result';
    state.phase = 'done';
    state.frozenLayout = computeMatchLayout();
    hideAim();
    hideRoleCallout();
    setHudVisible(false);
    questionEl.classList.add('is-hidden');
    hideBanner();
    if (Sound.isUnlocked()) {
      Sound.startMusic('title');
    }
    if (state.trickHits > profile.trickBest) {
      profile.trickBest = state.trickHits;
    }
    if (state.trickHits === 5) {
      bumpStat('trickPerfects', 1);
      awardCoins(25);
    }
    bumpStat('matches', 1);
    awardHeroXp(state.character.id, 15 + state.trickHits * 8);
    saveProfile();
    checkAchievements();
    const best = profile.trickBest;
    const coins = state.matchCoins;
    const html =
      '' +
      '<div class="panel">' +
      '  <p class="panel-kicker">Trick Shots</p>' +
      '  <div class="ribbon ' +
      (state.trickHits === 5 ? 'is-gold' : '') +
      '">' +
      (state.trickHits === 5 ? 'Perfect round' : 'Round complete') +
      '</div>' +
      '  <h2 class="result-heading">' +
      state.trickHits +
      ' / 5 targets</h2>' +
      '  <p class="result-sub">' +
      (state.trickHits === 5
        ? 'Five out of five! A perfect trick-shot round.'
        : 'Best round: ' + best + ' / 5. Keep practising those corners.') +
      '</p>' +
      '  <div class="stats-grid">' +
      '    <div class="stat"><span class="stat-label">Targets</span><span class="stat-value is-accent">' +
      state.trickHits +
      '/5</span></div>' +
      '    <div class="stat"><span class="stat-label">Coins earned</span><span class="stat-value is-green">+' +
      coins +
      '</span></div>' +
      '    <div class="stat"><span class="stat-label">Best ever</span><span class="stat-value">' +
      best +
      '/5</span></div>' +
      '    <div class="stat"><span class="stat-label">Hero level</span><span class="stat-value">LV ' +
      heroLevelFor(state.character.id) +
      '</span></div>' +
      '  </div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="trick-start">Play again</button>' +
      '    <div class="actions-row">' +
      '      <button class="btn btn-secondary btn-compact" type="button" data-action="arcade">Arcade</button>' +
      '      <button class="btn btn-ghost btn-compact" type="button" data-action="title">Team sheet</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'trick-result' });
    Sound.fanfare();
    commentarySay(state.trickHits === 5 ? 'Perfect trick-shot round!' : 'Trick-shot round complete.', {
      priority: true
    });
    announce('Trick shots complete. ' + state.trickHits + ' out of 5 targets.');
  }

  function startCup() {
    clearModeState('cup');
    state.cup = {
      active: true,
      stage: 0,
      stageWon: false,
      failed: false,
      complete: false,
      rewarded: false,
      unlockedGear: false
    };
    startMatch();
    announce('Cup run started. Quarter-final first.');
  }

  function startMatch() {
    Sound.ensure();
    Sound.startMusic('match');
    state.mode = 'match';
    state.phase = 'question';
    const roundRandom = state.daily ? seededRandom(hashString('daily-questions:' + state.daily.date)) : Math.random;
    state.rounds = Questions.createRounds(roundRandom, state.questionMode);
    state.roundIndex = 0;
    state.round = null;
    state.correct = 0;
    state.spellingCorrect = 0;
    state.spellingTotal = 0;
    state.mathCorrect = 0;
    state.mathTotal = 0;
    state.selected = null;
    state.outcome = null;
    state.totalMs = 0;
    state.answerElapsed = 0;
    state.streak = 0;
    state.bestStreakRun = 0;
    state.matchCoins = 0;
    state.trickHits = 0;
    state.scoutHits = 0;
    state.powerCards = { slow: 0, wall: 0, magnet: 0 };
    state.aimLimit = AIM_SECONDS * 1000;
    state.aimMagnet = false;
    state.wall = null;
    state.bonusTarget = null;
    state.scoutZone = null;
    state.roundBonus = null;
    state.impactDone = false;
    state.kickSoundPlayed = false;
    state.roundResults = [];
    state.particles = [];
    state.ripple = null;
    state.shake = 0;
    state.paused = false;
    state.submitted = false;
    state.skippedSave = false;
    state.savedRank = null;
    state.saving = false;
    state.saveError = '';
    state.win = false;
    state.frozenLayout = null;
    state.aimLayout = null;
    state.shareCardData = '';
    state.role = state.playRole === 'alternate' ? 'striker' : state.playRole;
    state.character =
      state.duel && state.duel.active ? characterById(state.duel.heroes[state.duel.turn]) : squadCharacter(state.role);
    hideAim();
    state.venue = VENUE_BY_ID[state.venueId] || VENUES[0];
    state.overlayReturn = 'title';
    hideBanner();
    hideOverlay();
    setHudVisible(true);
    updateSoundUi();
    updateHud();
    openQuestion(0);
    Sound.whistle(false);
    Sound.chant(state.venue.id);
    commentarySay(
      (state.cup ? CUP_STAGES[state.cup.stage].name + '! ' : '') +
        'Shootout time! ' +
        state.character.name +
        ' is ready.',
      { priority: true }
    );
    announce(
      'Shootout started. You are the ' + ROLES[state.role].label.toLowerCase() + ' with ' + state.character.name + '.'
    );
  }

  function chooseAnswer(index) {
    if (state.mode !== 'match' || state.phase !== 'question' || state.paused) {
      return;
    }
    const now = performance.now();
    const elapsed = Math.min(state.roundLimit, Math.max(0, now - state.roundStart));
    const correct = index === state.round.correctIndex;
    state.selected = index;
    state.answerElapsed = elapsed;
    state.totalMs += elapsed;
    incrementRoundTotals(state.round.type, correct);
    if (correct) {
      state.correct += 1;
      state.streak += 1;
      state.bestStreakRun = Math.max(state.bestStreakRun, state.streak);
      if (state.streak > profile.bestStreak) {
        profile.bestStreak = state.streak;
        saveProfile();
      }
      awardCoins(2);
      if (state.streak === 2 || state.streak === 4 || state.streak === 5) {
        grantPowerCard();
      }
    } else {
      state.streak = 0;
    }
    state.roundResults.push({
      correct: correct,
      timeout: false,
      type: state.round.type,
      elapsed: elapsed
    });
    setChoiceStates(index, false);
    updateHud();
    updateTimerUi(now);
    Sound.click();
    if (correct) {
      if (state.streak >= 2) {
        commentarySay(state.streak + ' in a row! ' + state.character.name + ' is on fire!');
      } else {
        commentarySay(['Correct!', 'Spot on!', 'Great read!'][Math.floor(Math.random() * 3)]);
      }
      showAim();
    } else {
      commentarySay('Oh no! That answer was off target.', { priority: true });
      state.outcome = buildOutcome(false, 'answer');
      state.phase = 'resolve';
      state.resolveStart = now;
      state.impactDone = false;
      state.kickSoundPlayed = false;
      state.aimLayout = null;
      announce('That was not the right answer. No aim this time.');
    }
  }

  function handleTimeout() {
    if (state.mode !== 'match' || state.phase !== 'question') {
      return;
    }
    state.selected = null;
    state.streak = 0;
    state.answerElapsed = state.roundLimit;
    state.totalMs += state.roundLimit;
    incrementRoundTotals(state.round.type, false);
    state.roundResults.push({
      correct: false,
      timeout: true,
      type: state.round.type,
      elapsed: state.roundLimit
    });
    state.outcome = buildOutcome(false, 'timeout');
    state.phase = 'resolve';
    state.resolveStart = performance.now();
    state.impactDone = false;
    state.kickSoundPlayed = false;
    state.aimLayout = null;
    setChoiceStates(null, true);
    updateHud();
    updateTimerUi(performance.now());
    commentarySay('Time is up! No aim this time.', { priority: true });
    announce('Time is up.');
  }

  function spawnParticles(x, y, options) {
    const opts = options || {};
    const count = opts.count || 60;
    const palette = opts.palette || ['#f7d34a', '#f4f6f8', '#37d67a', '#ff8a3d'];
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (opts.speed || 240) * (0.35 + Math.random() * 0.9);
      state.particles.push({
        x: x + (Math.random() - 0.5) * (opts.spread || 26),
        y: y + (Math.random() - 0.5) * (opts.spread || 26),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (opts.lift || 150),
        gravity: opts.gravity === undefined ? 760 : opts.gravity,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
        size: 4 + Math.random() * (opts.size || 7),
        color: palette[Math.floor(Math.random() * palette.length)],
        life: (opts.life || 1.8) * (0.7 + Math.random() * 0.7),
        alpha: opts.alpha === undefined ? 1 : opts.alpha
      });
    }
  }

  function onImpact(layout) {
    if (!state.outcome) {
      return;
    }
    const outcome = state.outcome;
    const targetX = layout.goal.x + layout.goal.w * outcome.nx;
    const targetY = layout.goal.y + layout.goal.h * outcome.ny;
    if (state.trickMode) {
      if (outcome.success) {
        state.ripple = { x: targetX, y: targetY, start: performance.now(), strength: 1 };
        Sound.goal();
        spawnParticles(targetX, targetY, {
          count: reduceMotion ? 18 : 52,
          palette: ['#f7d34a', '#f4f6f8', '#37d67a', state.character.accent],
          speed: 260,
          lift: 170,
          gravity: 720,
          life: 1.8,
          spread: 32
        });
        triggerFlash();
        state.shake = reduceMotion ? 0 : 0.75;
        bumpStat('trickHits', 1);
        awardCoins(10);
        saveProfile();
        checkAchievements();
        showBanner('TRICK SHOT', 'BULLSEYE!', '+10 coins · Next target!', 'is-good', 1350);
      } else {
        Sound.save();
        showBanner('TRICK SHOT', 'MISSED!', 'The keeper gets that one. Try the next target.', 'is-bad', 1350);
      }
      commentarySay(outcome.success ? 'Bullseye! Right in the target.' : 'So close! The keeper got there.', {
        priority: true
      });
      updateHud();
      updateTimerUi(performance.now());
      return;
    }
    const role = ROLES[state.role];
    let kicker = 'POINT';
    let title = '';
    let sub = '';
    let kind = 'is-bad';

    if (outcome.kind === 'goal') {
      state.ripple = { x: targetX, y: targetY, start: performance.now(), strength: 1.1 };
      Sound.goal();
      spawnParticles(targetX, targetY, {
        count: reduceMotion ? 24 : 74,
        palette: ['#f7d34a', '#f4f6f8', '#37d67a', state.character.accent, state.character.kit],
        speed: 280,
        lift: 190,
        gravity: 720,
        life: 2.1,
        spread: 40
      });
      triggerFlash();
      state.shake = reduceMotion ? 0 : 0.9;
    } else if (outcome.kind === 'save') {
      Sound.save();
      spawnParticles(targetX, targetY, {
        count: reduceMotion ? 10 : 26,
        palette: ['#f4f6f8', '#c8d5df', '#f7d34a'],
        speed: 190,
        lift: 60,
        gravity: 520,
        life: 1.1,
        size: 5,
        spread: 18
      });
      state.shake = reduceMotion ? 0 : 0.42;
    } else {
      Sound.miss();
    }

    if (outcome.success) {
      title = role.successTitle;
      sub = role.successSub;
      kind = 'is-good';
    } else if (outcome.reason === 'timeout') {
      title = state.role === 'striker' ? 'WIDE!' : 'TOO SLOW!';
      sub = role.timeoutSub;
      kind = 'is-bad';
    } else {
      title = role.failTitle;
      sub = role.failSub;
      kind = 'is-bad';
    }

    if (outcome.reason === 'timeout') {
      kicker = 'TIME UP';
    } else if (state.role === 'striker') {
      kicker = outcome.success ? 'SPOT KICK · GOAL' : 'SPOT KICK · NO GOAL';
    } else {
      kicker = outcome.success ? 'PENALTY · SAVED' : 'PENALTY · CONCEDED';
    }

    if (outcome.success) {
      let reward = 10 + gearCoinBonus(state.role);
      const bonuses = [];
      const streakBonus = Math.max(0, state.streak - 1);
      if (streakBonus > 0) {
        reward += streakBonus;
        bonuses.push('Streak +' + streakBonus);
      }
      if (state.roundBonus && state.roundBonus.trick) {
        reward += 10;
        state.trickHits += 1;
        bonuses.push('Trick shot +10');
      }
      if (state.roundBonus && state.roundBonus.scout) {
        reward += 8;
        state.scoutHits += 1;
        bonuses.push('Scout hit +8');
      }
      if (gearCoinBonus(state.role) > 0) {
        bonuses.push('gear +' + gearCoinBonus(state.role));
      }
      awardCoins(reward);
      if (bonuses.length) {
        sub = sub + ' ' + bonuses.join(' · ') + '.';
      }
      sub = sub + ' +' + reward + ' coins.';
    }

    if (outcome.success) {
      if (state.role === 'striker') {
        bumpStat('goals', 1);
      } else {
        bumpStat('saves', 1);
      }
      if (state.roundBonus && state.roundBonus.trick) {
        bumpStat('trickHits', 1);
      }
      if (state.roundBonus && state.roundBonus.scout) {
        bumpStat('scoutHits', 1);
      }
      saveProfile();
      checkAchievements();
      showCelebration();
      const celebration =
        CELEBRATIONS.find(function (item) {
          return item.id === profile.celebration;
        }) || CELEBRATIONS[0];
      const line =
        state.role === 'striker'
          ? state.character.name + ' scores! ' + celebration.text
          : 'What a save by ' + state.character.name + '! ' + celebration.text;
      commentarySay(line, { priority: true });
    } else if (outcome.kind === 'wide') {
      commentarySay('Just wide! The keeper breathes again.', { priority: true });
    } else if (state.role === 'striker') {
      commentarySay('Saved! The keeper guessed right.', { priority: true });
    } else {
      commentarySay('The striker finds the corner.', { priority: true });
    }

    showBanner(kicker, title, sub, kind, 1450);
    announce(title + ' ' + sub);
    updateHud();
    updateTimerUi(performance.now());
  }

  function finishRound() {
    hideBanner();
    hideAim();
    state.ripple = null;
    state.particles.length = 0;
    if (state.trickMode) {
      if (state.trickShots >= 5) {
        finishTrickShots();
      } else {
        startTrickRound();
      }
      return;
    }
    if (state.roundIndex >= ROUNDS - 1) {
      finishMatch();
      return;
    }
    openQuestion(state.roundIndex + 1);
  }

  function finishMatch() {
    state.frozenLayout = computeMatchLayout();
    state.mode = 'result';
    state.phase = 'done';
    state.win = state.correct >= 3;
    if (state.bestStreakRun > profile.bestStreak) {
      profile.bestStreak = state.bestStreakRun;
      saveProfile();
    }
    if (state.win) {
      awardCoins(10 + (state.correct === 5 ? 25 : 0));
    }
    if (state.cup && state.cup.active) {
      const stage = CUP_STAGES[state.cup.stage];
      if (state.win) {
        state.cup.stageWon = true;
        if (!state.cup.rewarded) {
          awardCoins(stage.reward);
          state.cup.rewarded = true;
          if (state.cup.stage === CUP_STAGES.length - 1) {
            profile.trophies += 1;
            profile.cupWins += 1;
            if (profile.gearOwned.indexOf('golden') < 0) {
              profile.gearOwned.push('golden');
              state.cup.unlockedGear = true;
            }
            state.cup.complete = true;
            saveProfile();
          }
        }
      } else {
        state.cup.failed = true;
      }
    }
    if (state.daily) {
      if (state.daily.newDay) {
        const previous = profile.lastDailyDate;
        if (previous === dateKeyOffset(-1)) {
          profile.dailyStreak += 1;
        } else if (previous !== state.daily.date) {
          profile.dailyStreak = 1;
        }
        profile.lastDailyDate = state.daily.date;
        if (profile.dailyHistory.indexOf(state.daily.date) < 0) {
          profile.dailyHistory.push(state.daily.date);
          profile.dailyHistory = profile.dailyHistory.slice(-30);
        }
        const dailyReward = 20 + Math.min(7, profile.dailyStreak) * 5;
        awardCoins(dailyReward);
        state.daily.newDay = false;
        state.daily.rewarded = true;
        saveProfile();
      }
    }
    if (state.rivalId) {
      const rival = RIVALS.find(function (item) {
        return item.id === state.rivalId;
      });
      if (rival) {
        const already = profile.rivalsBeaten.indexOf(rival.id) >= 0;
        state.rivalResult = {
          id: rival.id,
          name: rival.name,
          won: state.win,
          reward: already ? 0 : rival.reward,
          firstWin: false
        };
        if (state.win && !already) {
          profile.rivalsBeaten.push(rival.id);
          state.rivalResult.firstWin = true;
          awardCoins(rival.reward);
          if (profile.rivalsBeaten.length === RIVALS.length) {
            awardCoins(100);
            state.rivalResult.allBeaten = true;
          }
          saveProfile();
        }
      }
    }
    if (!state.duel && !state.trickMode && profile.weeklyBonusWeek !== currentWeekKey()) {
      awardCoins(20);
      profile.weeklyBonusWeek = currentWeekKey();
      state.weeklyBonusAwarded = true;
      saveProfile();
    }
    bumpStat('matches', 1);
    if (!state.trickMode && state.correct === 5) {
      bumpStat('perfects', 1);
    }
    const xpBase =
      10 +
      state.correct * 8 +
      (state.win ? 15 : 0) +
      (state.correct === 5 ? 25 : 0) +
      (state.cup && state.cup.active ? 10 : 0);
    if (state.playRole === 'alternate') {
      awardHeroXp(squadCharacter('striker').id, Math.max(6, Math.round(xpBase * 0.6)));
      awardHeroXp(squadCharacter('goalie').id, Math.max(6, Math.round(xpBase * 0.55)));
    } else {
      awardHeroXp(state.character.id, xpBase);
    }
    saveProfile();
    checkAchievements();
    state.aimLayout = null;
    state.aimDrag = null;
    hideAim();
    hideRoleCallout();
    setHudVisible(false);
    questionEl.classList.add('is-hidden');
    hideBanner();
    if (Sound.isUnlocked()) {
      Sound.startMusic('title');
    }
    window.setTimeout(function () {
      if (state.win) {
        Sound.fanfare();
      } else {
        Sound.defeat();
      }
    }, 120);
    if (state.duel && state.duel.active) {
      const duelResult = {
        name: state.duel.names[state.duel.turn],
        hero: state.duel.heroes[state.duel.turn],
        correct: state.correct,
        totalMs: Math.round(state.totalMs),
        bestStreak: state.bestStreakRun
      };
      state.duel.results[state.duel.turn] = duelResult;
      if (state.duel.turn === 0) {
        state.duel.turn = 1;
        showDuelHandoff(duelResult);
        announce(duelResult.name + ' scored ' + duelResult.correct + ' out of 5. Player 2 is up.');
      } else {
        state.duel.complete = true;
        awardCoins(25);
        showDuelFinal();
      }
      commentarySay('Full time! ' + duelResult.name + ' scored ' + duelResult.correct + ' out of 5.', {
        priority: true
      });
      return;
    }
    renderResult();
    announce(
      state.win
        ? 'Shootout won. ' + state.correct + ' out of 5 correct.'
        : 'Shootout lost. ' + state.correct + ' out of 5 correct.'
    );
    commentarySay(
      state.win
        ? 'Full time! ' + state.character.name + ' wins the shootout!'
        : 'Full time. The shootout slips away this time.',
      { priority: true }
    );
  }

  function roundStripHtml() {
    return state.roundResults
      .map(function (result, index) {
        const type = result.type === 'math' ? 'Maths' : 'Spell';
        return (
          '<div class="round-chip ' +
          (result.correct ? 'is-success' : 'is-fail') +
          '">' +
          '<strong>' +
          (result.correct ? '✓' : '×') +
          '</strong>' +
          '<span>R' +
          (index + 1) +
          ' ' +
          type +
          '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  function resultRibbon() {
    if (state.rivalResult) {
      return (
        '<div class="ribbon ' +
        (state.rivalResult.won ? '' : 'is-bad') +
        '">' +
        (state.rivalResult.won ? 'Rival beaten' : 'Rival wins') +
        '</div>'
      );
    }
    if (state.cup && state.cup.active) {
      if (state.cup.failed) {
        return '<div class="ribbon is-bad">Cup run over</div>';
      }
      if (state.cup.stage === CUP_STAGES.length - 1 && state.cup.stageWon) {
        return '<div class="ribbon is-gold">Cup winners</div>';
      }
      if (state.cup.stageWon) {
        return '<div class="ribbon">' + escapeHtml(CUP_STAGES[state.cup.stage].name) + ' won</div>';
      }
    }
    if (state.correct === 5) {
      return '<div class="ribbon is-gold">Perfect shootout</div>';
    }
    if (state.win) {
      return '<div class="ribbon">Shootout won</div>';
    }
    return '<div class="ribbon is-bad">Shootout lost</div>';
  }

  function resultHeading() {
    if (state.rivalResult) {
      return state.rivalResult.won ? state.rivalResult.name + ' beaten!' : 'Rival wins';
    }
    if (state.cup && state.cup.active) {
      if (state.cup.failed) {
        return 'Cup run over';
      }
      if (state.cup.stage === CUP_STAGES.length - 1 && state.cup.stageWon) {
        return 'Cup champions!';
      }
      if (state.cup.stageWon && state.cup.stage === 0) {
        return 'Into the semi-final!';
      }
      if (state.cup.stageWon && state.cup.stage === 1) {
        return 'Into the final!';
      }
    }
    if (state.correct === 5) {
      return 'Perfect five!';
    }
    if (state.correct === 4) {
      if (state.playRole === 'alternate') {
        return 'Two-way hero!';
      }
      return state.role === 'striker' ? 'Spot-kick hero!' : 'The wall holds!';
    }
    if (state.correct === 3) {
      return 'Shootout won!';
    }
    if (state.correct === 2) {
      return 'So close!';
    }
    return 'Tough night!';
  }

  function resultSub() {
    const role = ROLES[state.role];
    if (state.rivalResult) {
      if (state.rivalResult.won) {
        return (
          'You beat ' +
          state.rivalResult.name +
          ' with ' +
          state.correct +
          ' of 5.' +
          (state.rivalResult.firstWin
            ? ' +' + state.rivalResult.reward + ' coins!'
            : ' Rival already beaten — no extra reward.') +
          (state.rivalResult.allBeaten ? ' All five rivals beaten: +100 bonus!' : '')
        );
      }
      return state.rivalResult.name + ' holds you out this time. You answered ' + state.correct + ' of 5. Try again.';
    }
    if (state.cup && state.cup.active) {
      const stage = CUP_STAGES[state.cup.stage];
      if (state.cup.failed) {
        return (
          'The ' +
          escapeHtml(stage.name.toLowerCase()) +
          ' got away. You answered ' +
          state.correct +
          ' of 5. Try the cup again or play a friendly.'
        );
      }
      if (state.cup.stage === CUP_STAGES.length - 1 && state.cup.stageWon) {
        return (
          'You won the cup with ' +
          state.correct +
          ' of 5! Trophies: ' +
          profile.trophies +
          '.' +
          (state.cup.unlockedGear ? ' Golden Gear unlocked!' : '')
        );
      }
      if (state.cup.stageWon) {
        return (
          'You answered ' +
          state.correct +
          ' of 5 and won the ' +
          escapeHtml(stage.name.toLowerCase()) +
          '. Next up: ' +
          escapeHtml(CUP_STAGES[state.cup.stage + 1].name) +
          '.'
        );
      }
    }
    if (state.correct === 5) {
      return 'Five out of five under the lights. ' + escapeHtml(state.character.name) + ' made it look easy.';
    }
    if (state.win) {
      if (state.playRole === 'alternate') {
        return 'You answered ' + state.correct + ' of 5 correctly and won the shootout, switching roles every round.';
      }
      return (
        'You answered ' +
        state.correct +
        ' of 5 correctly and won the shootout as the ' +
        role.label.toLowerCase() +
        '.'
      );
    }
    if (state.correct === 2) {
      return 'Two out of five. One more correct answer would have won the shootout.';
    }
    return 'Only ' + state.correct + ' out of 5 this time. Check the answers, take a breath and go again.';
  }

  function cupProgressHtml() {
    if (!state.cup || !state.cup.active) {
      return '';
    }
    return (
      '<div class="cup-progress" aria-label="Cup progress">' +
      CUP_STAGES.map(function (stage, index) {
        let status = 'is-future';
        if (index < state.cup.stage || (index === state.cup.stage && state.cup.stageWon)) {
          status = 'is-done';
        } else if (index === state.cup.stage) {
          status = 'is-current';
        }
        const mark = status === 'is-done' ? '✓' : status === 'is-current' ? '●' : '·';
        return '<span class="cup-step ' + status + '"><em>' + stage.short + '</em><strong>' + mark + '</strong></span>';
      }).join('<i>›</i>') +
      '</div>'
    );
  }

  function resultActionsHtml() {
    if (state.daily) {
      return (
        '<div class="actions">' +
        '  <button class="btn btn-primary" type="button" data-action="daily-replay">Replay today</button>' +
        '  <div class="actions-row">' +
        '    <button class="btn btn-secondary btn-compact" type="button" data-action="title">Team sheet</button>' +
        '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Board</button>' +
        '  </div>' +
        '</div>'
      );
    }
    if (state.rivalResult) {
      const currentIndex = RIVALS.findIndex(function (rival) {
        return rival.id === state.rivalResult.id;
      });
      const next = RIVALS[currentIndex + 1];
      if (state.rivalResult.won && next) {
        return (
          '<div class="actions">' +
          '  <button class="btn btn-primary" type="button" data-action="rival-next">Next rival: ' +
          escapeHtml(next.name) +
          '</button>' +
          '  <div class="actions-row actions-row--three">' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="arcade">Arcade</button>' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Board</button>' +
          '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Team sheet</button>' +
          '  </div>' +
          '</div>'
        );
      }
      if (state.rivalResult.won) {
        return (
          '<div class="actions">' +
          '  <button class="btn btn-primary" type="button" data-action="arcade">All rivals beaten!</button>' +
          '  <div class="actions-row">' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="rival-retry">Rematch</button>' +
          '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Team sheet</button>' +
          '  </div>' +
          '</div>'
        );
      }
      return (
        '<div class="actions">' +
        '  <button class="btn btn-primary" type="button" data-action="rival-retry">Try rival again</button>' +
        '  <div class="actions-row actions-row--three">' +
        '    <button class="btn btn-secondary btn-compact" type="button" data-action="arcade">Arcade</button>' +
        '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Board</button>' +
        '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Team sheet</button>' +
        '  </div>' +
        '</div>'
      );
    }
    if (state.cup && state.cup.active) {
      if (state.cup.failed) {
        return (
          '<div class="actions">' +
          '  <button class="btn btn-primary" type="button" data-action="cup-retry">Try cup again</button>' +
          '  <div class="actions-row actions-row--three">' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="play-again">Friendly</button>' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Board</button>' +
          '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Change hero</button>' +
          '  </div>' +
          '</div>'
        );
      }
      if (state.cup.stageWon && state.cup.stage < CUP_STAGES.length - 1) {
        const next = CUP_STAGES[state.cup.stage + 1];
        return (
          '<div class="actions">' +
          '  <button class="btn btn-primary" type="button" data-action="cup-next">Next: ' +
          escapeHtml(next.name) +
          '</button>' +
          '  <div class="actions-row">' +
          '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Leaderboard</button>' +
          '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Change hero</button>' +
          '  </div>' +
          '</div>'
        );
      }
      return (
        '<div class="actions">' +
        '  <button class="btn btn-primary" type="button" data-action="cup-retry">Start a new cup</button>' +
        '  <div class="actions-row">' +
        '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Leaderboard</button>' +
        '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Change hero</button>' +
        '  </div>' +
        '</div>'
      );
    }
    return (
      '<div class="actions">' +
      '  <button class="btn btn-secondary" type="button" data-action="play-again">Play again</button>' +
      '  <div class="actions-row">' +
      '    <button class="btn btn-secondary btn-compact" type="button" data-action="leaderboard">Leaderboard</button>' +
      '    <button class="btn btn-ghost btn-compact" type="button" data-action="title">Change hero</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function resultSaveHtml() {
    if (state.submitted) {
      return (
        '<div class="score-form">' +
        '<p class="panel-kicker">Leaderboard</p>' +
        '<p class="result-sub">' +
        (state.savedRank
          ? 'Saved! You are <strong>#' + state.savedRank + '</strong> on the board.'
          : 'Score saved to the board.') +
        '</p>' +
        '</div>'
      );
    }
    if (state.skippedSave) {
      return (
        '<div class="score-form">' +
        '<p class="panel-kicker">Leaderboard</p>' +
        '<p class="result-sub">Score not saved.</p>' +
        '</div>'
      );
    }
    return (
      '<form class="score-form" id="score-form">' +
      '<label class="score-label" for="score-name">Your name for the leaderboard</label>' +
      '<input id="score-name" class="score-input" name="name" type="text" value="' +
      escapeHtml(state.playerName) +
      '" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="e.g. Sam the Striker">' +
      '<p class="score-hint">2-24 characters. Ranked by correct answers, then spelling, then total time.</p>' +
      '<p class="score-status" id="score-status" aria-live="polite">' +
      escapeHtml(state.saveError) +
      '</p>' +
      '<div class="actions-row">' +
      '  <button class="btn btn-primary" type="submit"' +
      (state.saving ? ' disabled' : '') +
      '>' +
      (state.saving ? 'Saving...' : 'Save score') +
      '</button>' +
      '  <button class="btn btn-ghost" type="button" data-action="skip-save">Not now</button>' +
      '</div>' +
      '</form>'
    );
  }

  function renderResult() {
    state.overlayReturn = 'result';
    const savedName = state.playerName || readStorage(NAME_KEY, '');
    if (savedName && !state.playerName) {
      state.playerName = savedName;
    }
    const mode = QUESTION_MODES[state.questionMode] || QUESTION_MODES.both;
    const spellingValue = state.spellingTotal ? state.spellingCorrect + '/' + state.spellingTotal : '—';
    const mathValue = state.mathTotal ? state.mathCorrect + '/' + state.mathTotal : '—';
    const cupKicker = state.cup && state.cup.active ? CUP_STAGES[state.cup.stage].name + ' · ' : '';
    const dailyKicker = state.daily ? 'Daily Challenge · ' + state.daily.date.replace(/-/g, '\u2011') + ' · ' : '';
    const rivalKicker = state.rivalResult ? 'Rival: ' + state.rivalResult.name + ' · ' : '';
    const html =
      '' +
      '<div class="panel">' +
      '  <p class="panel-kicker">Full time · ' +
      escapeHtml(dailyKicker) +
      escapeHtml(rivalKicker) +
      escapeHtml(cupKicker) +
      escapeHtml(mode.fullLabel) +
      ' · ' +
      escapeHtml(state.venue.name) +
      '</p>' +
      resultRibbon() +
      '  <h2 class="result-heading">' +
      resultHeading() +
      '</h2>' +
      '  <p class="result-sub">' +
      resultSub() +
      '</p>' +
      '  <div class="round-strip">' +
      roundStripHtml() +
      '</div>' +
      '  <div class="stats-grid">' +
      '    <div class="stat"><span class="stat-label">Correct</span><span class="stat-value is-accent">' +
      state.correct +
      '/5</span></div>' +
      '    <div class="stat"><span class="stat-label">Spelling</span><span class="stat-value is-green">' +
      spellingValue +
      '</span></div>' +
      '    <div class="stat"><span class="stat-label">Maths</span><span class="stat-value">' +
      mathValue +
      '</span></div>' +
      '    <div class="stat"><span class="stat-label">Total time</span><span class="stat-value">' +
      formatTime(state.totalMs) +
      '</span></div>' +
      '  </div>' +
      '<div class="reward-line">' +
      '  <span>Coins +' +
      state.matchCoins +
      '</span>' +
      '  <span>Best streak x' +
      state.bestStreakRun +
      '</span>' +
      '  <span>Trick shots ' +
      state.trickHits +
      '</span>' +
      '  <span>Scout hits ' +
      state.scoutHits +
      '</span>' +
      (state.daily ? '  <span>Daily streak ' + profile.dailyStreak + '</span>' : '') +
      (state.weeklyBonusAwarded ? '  <span>Weekly league +20</span>' : '') +
      '</div>' +
      cupProgressHtml() +
      resultSaveHtml() +
      '<div class="share-line"><button class="btn btn-secondary btn-compact" type="button" data-action="share-result">Share score card</button></div>' +
      resultActionsHtml() +
      '</div>';
    showOverlay(html, { title: false, screen: 'result' });
    if (Sound.isUnlocked()) {
      Sound.startMusic('title');
    }
    if (!state.shareCardData) {
      state.shareCardData = safeBuildShareCard();
    }
    if (!state.submitted && !state.skippedSave) {
      const input = document.getElementById('score-name');
      if (input && !coarsePointer) {
        window.setTimeout(function () {
          try {
            input.focus({ preventScroll: true });
            input.select();
          } catch (error) {}
        }, 80);
      }
    }
  }

  function buildShareCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const c = canvas.getContext('2d');
    const hero = state.character;
    const name = state.playerName || 'Penalty Hero';
    const roleLabel =
      state.playRole === 'alternate' ? 'Alternate roles' : ROLES[state.role] ? ROLES[state.role].label : 'Striker';
    const bg = c.createLinearGradient(0, 0, 900, 1200);
    bg.addColorStop(0, '#0b2638');
    bg.addColorStop(0.48, '#07121c');
    bg.addColorStop(1, '#160d24');
    c.fillStyle = bg;
    c.fillRect(0, 0, 900, 1200);
    c.save();
    c.globalAlpha = 0.18;
    c.fillStyle = hero.kit;
    c.beginPath();
    c.arc(780, 140, 260, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = hero.accent;
    c.beginPath();
    c.arc(90, 1040, 220, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.strokeStyle = 'rgba(247, 211, 74, 0.5)';
    c.lineWidth = 3;
    c.strokeRect(22, 22, 856, 1156);

    c.fillStyle = '#f7d34a';
    c.font = '800 24px "Baloo 2", sans-serif';
    c.textAlign = 'left';
    c.fillText('FOOTBALL SCHOOL', 58, 84);
    c.fillStyle = '#f4f6f8';
    c.font = '800 76px "Baloo 2", sans-serif';
    c.fillText('PENALTY HEROES', 54, 152);
    c.fillStyle = 'rgba(244, 246, 248, 0.72)';
    c.font = '700 20px "Nunito", sans-serif';
    c.fillText(
      state.cup
        ? 'Cup run · ' + CUP_STAGES[state.cup.stage].name
        : state.daily
          ? 'Daily Challenge · ' + state.daily.date
          : state.rivalResult
            ? 'Rival beaten · ' + state.rivalResult.name
            : state.venue.name,
      58,
      190
    );

    const avatar = document.createElement('canvas');
    Art.drawAvatar(avatar, hero, 260);
    c.save();
    c.beginPath();
    c.arc(240, 400, 132, 0, Math.PI * 2);
    c.clip();
    c.drawImage(avatar, 108, 268, 264, 264);
    c.restore();
    c.strokeStyle = 'rgba(247, 211, 74, 0.7)';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(240, 400, 134, 0, Math.PI * 2);
    c.stroke();

    c.fillStyle = '#f4f6f8';
    c.font = '800 48px "Baloo 2", sans-serif';
    c.fillText(name.slice(0, 22), 410, 340);
    c.fillStyle = 'rgba(244, 246, 248, 0.78)';
    c.font = '700 22px "Nunito", sans-serif';
    c.fillText(hero.name + ' · ' + roleLabel + ' · ' + state.venue.name, 412, 378);
    c.fillStyle = '#f7d34a';
    c.font = '800 30px "Baloo 2", sans-serif';
    c.fillText('LEVEL ' + heroLevelFor(hero.id), 412, 422);

    c.fillStyle = 'rgba(255, 255, 255, 0.07)';
    c.beginPath();
    c.roundRect(58, 540, 784, 220, 26);
    c.fill();
    c.strokeStyle = 'rgba(247, 211, 74, 0.35)';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = 'rgba(244, 246, 248, 0.65)';
    c.font = '800 16px "Nunito", sans-serif';
    c.fillText('CORRECT ANSWERS', 92, 592);
    c.fillStyle = '#f7d34a';
    c.font = '800 76px "Baloo 2", sans-serif';
    c.fillText(state.correct + '/5', 90, 664);
    c.fillStyle = 'rgba(244, 246, 248, 0.65)';
    c.font = '800 16px "Nunito", sans-serif';
    c.fillText('SPELLING', 390, 592);
    c.fillStyle = '#9bf3be';
    c.font = '800 42px "Baloo 2", sans-serif';
    c.fillText(state.spellingCorrect + '/' + Math.max(0, state.spellingTotal), 390, 652);
    c.fillStyle = 'rgba(244, 246, 248, 0.65)';
    c.font = '800 16px "Nunito", sans-serif';
    c.fillText('MATHS', 610, 592);
    c.fillStyle = '#f4f6f8';
    c.font = '800 42px "Baloo 2", sans-serif';
    c.fillText(state.mathCorrect + '/' + Math.max(0, state.mathTotal), 610, 652);
    c.fillStyle = 'rgba(244, 246, 248, 0.65)';
    c.font = '700 15px "Nunito", sans-serif';
    c.fillText('Total answer time ' + formatTime(state.totalMs) + ' · Best streak x' + state.bestStreakRun, 92, 716);

    const chips = [
      'Coins +' + state.matchCoins,
      'Trophies ' + profile.trophies,
      'Trick shots ' + state.trickHits,
      'Scout hits ' + state.scoutHits
    ];
    c.font = '800 18px "Nunito", sans-serif';
    chips.forEach(function (label, index) {
      const x = 58 + index * 196;
      c.fillStyle = 'rgba(247, 211, 74, 0.12)';
      c.beginPath();
      c.roundRect(x, 820, 178, 52, 12);
      c.fill();
      c.fillStyle = '#ffe98a';
      c.textAlign = 'center';
      c.fillText(label, x + 89, 853);
    });
    c.textAlign = 'left';
    c.fillStyle = 'rgba(244, 246, 248, 0.7)';
    c.font = '700 18px "Nunito", sans-serif';
    c.fillText(
      'Celebration: ' +
        (
          CELEBRATIONS.find(function (item) {
            return item.id === profile.celebration;
          }) || CELEBRATIONS[0]
        ).name,
      58,
      940
    );
    c.fillStyle = 'rgba(244, 246, 248, 0.42)';
    c.font = '700 16px "Nunito", sans-serif';
    c.fillText('penalty-heroes · ' + todayKey(), 58, 1120);
    c.fillStyle = '#f7d34a';
    c.font = '800 30px "Baloo 2", sans-serif';
    c.textAlign = 'right';
    c.fillText('PLAY THE SHOOTOUT', 842, 1120);
    return canvas.toDataURL('image/png');
  }

  function safeBuildShareCard() {
    try {
      return buildShareCard();
    } catch (error) {
      return '';
    }
  }

  function downloadShareCard(url) {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'penalty-heroes-card.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {}
  }

  function shareResult() {
    const url = state.shareCardData || safeBuildShareCard();
    if (!url) {
      announce('Could not create a share card on this device.');
      return;
    }
    state.shareCardData = url;
    let file = null;
    try {
      const base64 = url.split(',')[1];
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      file = new File([bytes], 'penalty-heroes-card.png', { type: 'image/png' });
    } catch (error) {}
    let canShareFile = false;
    if (file && navigator.share && navigator.canShare) {
      try {
        canShareFile = navigator.canShare({ files: [file] });
      } catch (error) {
        canShareFile = false;
      }
    }
    if (canShareFile) {
      try {
        navigator
          .share({
            files: [file],
            title: 'Penalty Heroes score',
            text: (state.playerName || 'Penalty Hero') + ' scored ' + state.correct + '/5 in Penalty Heroes!'
          })
          .catch(function () {
            downloadShareCard(url);
          });
        return;
      } catch (error) {}
    }
    downloadShareCard(url);
  }

  function scorePayload(name) {
    return {
      name: name,
      character: state.playRole === 'alternate' ? squadCharacter('striker').id : state.character.id,
      role: state.playRole,
      score: state.correct,
      spelling: state.spellingCorrect,
      durationMs: Math.max(1000, Math.round(state.totalMs)),
      mode: state.questionMode,
      clientId: clientId()
    };
  }

  function queueScore(payload) {
    let queue = [];
    try {
      queue = JSON.parse(readStorage(PENDING_KEY, '[]'));
      if (!Array.isArray(queue)) {
        queue = [];
      }
    } catch (error) {
      queue = [];
    }
    queue.push(payload);
    writeStorage(PENDING_KEY, JSON.stringify(queue.slice(-5)));
  }

  function flushQueuedScores() {
    let queue = [];
    try {
      queue = JSON.parse(readStorage(PENDING_KEY, '[]'));
      if (!Array.isArray(queue) || !queue.length) {
        return;
      }
    } catch (error) {
      return;
    }
    const remaining = [];
    let index = 0;
    function next() {
      if (index >= queue.length) {
        writeStorage(PENDING_KEY, JSON.stringify(remaining));
        return;
      }
      const payload = queue[index++];
      fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok && response.status !== 400) {
            remaining.push(payload);
          }
          next();
        })
        .catch(function () {
          remaining.push(payload);
          next();
        });
    }
    next();
  }

  function submitScore() {
    if (state.saving || state.submitted) {
      return;
    }
    const input = document.getElementById('score-name');
    const name = (input ? input.value : state.playerName).trim();
    const status = document.getElementById('score-status');
    if (name.length < 2 || name.length > 24) {
      state.saveError = 'Please use a name between 2 and 24 characters.';
      if (status) {
        status.textContent = state.saveError;
      }
      return;
    }
    state.playerName = name;
    writeStorage(NAME_KEY, name);
    state.saving = true;
    state.saveError = '';
    if (status) {
      status.textContent = 'Saving...';
    }
    const payload = scorePayload(name);
    fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) {
            const error = new Error(body.error || 'Could not save score');
            error.status = response.status;
            throw error;
          }
          return body;
        });
      })
      .then(function (body) {
        state.saving = false;
        state.submitted = true;
        state.savedRank = body.rank;
        writeStorage(NAME_KEY, name);
        renderResult();
        announce('Score saved. Rank ' + body.rank + '.');
      })
      .catch(function (error) {
        state.saving = false;
        if (error && error.status === 400) {
          state.saveError = error.message + '. Try a different name.';
          if (status) {
            status.textContent = state.saveError;
          }
          return;
        }
        queueScore(payload);
        state.saveError = 'Could not save right now. Your score is queued and will retry later.';
        if (status) {
          status.textContent = state.saveError;
        }
      });
  }

  function boardRows(entries) {
    if (!entries.length) {
      return '<p class="board-loading">No scores yet. Be the first hero on the board.</p>';
    }
    let html =
      '<div class="board-row board-row--head"><span>#</span><span>Name</span><span>Hero</span><span>Spell</span><span>Score</span><span>Time</span></div>';
    entries.forEach(function (entry) {
      const hero = characterById(entry.character);
      const mode = QUESTION_MODES[entry.mode] || QUESTION_MODES.both;
      const spellTotal = mode.spellingRounds;
      const spellText = spellTotal ? entry.spelling + '/' + spellTotal : '—';
      const roleLabel =
        entry.role === 'goalie' ? 'GK' : entry.role === 'both' || entry.role === 'alternate' ? 'ALT' : 'ST';
      const heroLabel = escapeHtml(hero.name) + ' · ' + roleLabel + ' · ' + escapeHtml(mode.label);
      html +=
        '<div class="board-row' +
        (state.submitted && state.savedRank === entry.rank ? ' is-you' : '') +
        '">' +
        '<span>' +
        entry.rank +
        '</span>' +
        '<span class="board-name" title="' +
        escapeHtml(entry.name) +
        '">' +
        escapeHtml(entry.name) +
        '</span>' +
        '<span class="board-hero" title="' +
        escapeHtml(
          (entry.role === 'both' || entry.role === 'alternate'
            ? 'Alternate roles'
            : ROLES[entry.role]
              ? ROLES[entry.role].label
              : entry.role) +
            ' · ' +
            mode.fullLabel
        ) +
        '">' +
        heroLabel +
        '</span>' +
        '<span class="board-spell">' +
        spellText +
        '</span>' +
        '<span class="board-score">' +
        entry.score +
        '/5</span>' +
        '<span class="board-time">' +
        formatTime(entry.durationMs) +
        '</span>' +
        '</div>';
    });
    return html;
  }

  function loadBoard(period) {
    const list = document.getElementById('board-list');
    if (!list) {
      return;
    }
    const weekly = period === 'weekly';
    fetch('/api/leaderboard?limit=50' + (weekly ? '&period=weekly' : ''), {
      headers: { Accept: 'application/json' }
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('board unavailable');
        }
        return response.json();
      })
      .then(function (payload) {
        list.innerHTML = boardRows(payload.entries || []);
      })
      .catch(function () {
        list.innerHTML = '<p class="board-loading">The leaderboard is unavailable right now. Try again soon.</p>';
      });
  }

  function showLeaderboard(period) {
    const active = period === 'weekly' ? 'weekly' : 'all';
    state.overlayReturn = state.mode === 'result' ? 'result' : 'title';
    const html =
      '' +
      '<div class="panel panel--wide">' +
      '  <p class="panel-kicker">Global top 50</p>' +
      '  <h2 class="result-heading">Penalty Heroes board</h2>' +
      '  <div class="board-tabs">' +
      '    <button class="board-tab' +
      (active === 'all' ? ' is-selected' : '') +
      '" type="button" data-action="board-period" data-period="all">All time</button>' +
      '    <button class="board-tab' +
      (active === 'weekly' ? ' is-selected' : '') +
      '" type="button" data-action="board-period" data-period="weekly">This week</button>' +
      '  </div>' +
      '  <p class="result-sub">Ranked by correct answers, then spelling, then total time. Spell shows spelling correct for that run.</p>' +
      '  <div class="board-list" id="board-list" aria-live="polite" tabindex="0" aria-label="Leaderboard scores"><p class="board-loading">Loading scores...</p></div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="board-back" data-autofocus>Back</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'leaderboard' });
    loadBoard(active);
  }

  function creatorDraftFromProfile() {
    return profile.custom ? normaliseCustomDraft(profile.custom) : defaultCreatorDraft();
  }

  function showCreator() {
    state.overlayReturn = 'title';
    state.creatorDraft = creatorDraftFromProfile();
    renderCreator();
  }

  function creatorSwatch(field, value, label, background) {
    const selected = state.creatorDraft[field] === value;
    return (
      '<button class="creator-swatch' +
      (selected ? ' is-selected' : '') +
      '" type="button" data-action="creator-choice" data-field="' +
      field +
      '" data-value="' +
      escapeHtml(value) +
      '" aria-label="' +
      escapeHtml(label) +
      '" aria-pressed="' +
      selected +
      '"><span style="background:' +
      background +
      '"></span><em>' +
      escapeHtml(label) +
      '</em></button>'
    );
  }

  function renderCreator() {
    const draft = state.creatorDraft;
    const skinOptions = CUSTOM_OPTIONS.skins
      .map(function (skin) {
        return creatorSwatch('skin', skin.value, skin.label, skin.value);
      })
      .join('');
    const hairOptions = CUSTOM_OPTIONS.hairColours
      .map(function (hair) {
        return creatorSwatch('hairColour', hair.value, hair.label, hair.value);
      })
      .join('');
    const styleOptions = CUSTOM_OPTIONS.hairStyles
      .map(function (style) {
        const selected = draft.hairStyle === style.value;
        return (
          '<button class="creator-pill' +
          (selected ? ' is-selected' : '') +
          '" type="button" data-action="creator-choice" data-field="hairStyle" data-value="' +
          style.value +
          '" aria-pressed="' +
          selected +
          '">' +
          escapeHtml(style.label) +
          '</button>'
        );
      })
      .join('');
    const kitOptions = CUSTOM_OPTIONS.kits
      .map(function (kit) {
        const selected = draft.kitId === kit.value;
        return (
          '<button class="creator-kit' +
          (selected ? ' is-selected' : '') +
          '" type="button" data-action="creator-choice" data-field="kitId" data-value="' +
          kit.value +
          '" aria-label="' +
          escapeHtml(kit.label) +
          ' kit" aria-pressed="' +
          selected +
          '"><span style="background:' +
          kit.kit +
          '"></span><i style="background:' +
          kit.accent +
          '"></i><em>' +
          escapeHtml(kit.label) +
          '</em></button>'
        );
      })
      .join('');
    const html =
      '' +
      '<div class="panel panel--wide creator-panel">' +
      '  <p class="panel-kicker">Build your player</p>' +
      '  <h2 class="result-heading">Make your hero</h2>' +
      '  <p class="result-sub">Create a homegrown star. Your player joins the team sheet and can be used in any role.</p>' +
      '  <div class="creator-layout">' +
      '    <div class="creator-preview"><canvas id="creator-preview" class="creator-preview-canvas" aria-label="Custom player preview"></canvas><span id="creator-preview-name" class="creator-preview-name">' +
      escapeHtml(draft.name) +
      '</span><span class="creator-preview-note">Live team-sheet preview</span></div>' +
      '    <div class="creator-fields">' +
      '      <label class="creator-field"><span>Player name</span><input id="creator-name" class="score-input creator-input" type="text" maxlength="18" value="' +
      escapeHtml(draft.name) +
      '" autocomplete="off" autocapitalize="words" spellcheck="false"></label>' +
      '      <label class="creator-field creator-number"><span>Shirt number</span><input id="creator-number" class="score-input creator-input" type="number" min="1" max="99" value="' +
      draft.number +
      '"></label>' +
      '      <div class="creator-group"><span class="creator-label">Skin</span><div class="creator-swatches">' +
      skinOptions +
      '</div></div>' +
      '      <div class="creator-group"><span class="creator-label">Hair colour</span><div class="creator-swatches">' +
      hairOptions +
      '</div></div>' +
      '      <div class="creator-group"><span class="creator-label">Hair style</span><div class="creator-pills">' +
      styleOptions +
      '</div></div>' +
      '      <div class="creator-group"><span class="creator-label">Kit colour</span><div class="creator-kits">' +
      kitOptions +
      '</div></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="creator-save">Save player</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="creator-cancel">Cancel</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'creator' });
    renderCreatorPreview();
  }

  function renderCreatorPreview() {
    const canvas = document.getElementById('creator-preview');
    const name = document.getElementById('creator-preview-name');
    if (canvas) {
      Art.drawAvatar(canvas, customCharacterFromDraft(state.creatorDraft), 132);
    }
    if (name) {
      name.textContent = state.creatorDraft.name || 'Your Player';
    }
  }

  function saveCreator() {
    const nameInput = document.getElementById('creator-name');
    const numberInput = document.getElementById('creator-number');
    state.creatorDraft.name = nameInput ? nameInput.value : state.creatorDraft.name;
    state.creatorDraft.number = numberInput ? Number.parseInt(numberInput.value, 10) : state.creatorDraft.number;
    const safe = normaliseCustomDraft(state.creatorDraft);
    profile.custom = safe;
    const custom = customCharacterFromDraft(safe);
    const slot = state.playRole === 'alternate' ? state.squadSlot : state.playRole;
    profile.squad[slot] = custom ? 'custom' : profile.squad[slot];
    state.character = custom || CHARACTERS[0];
    state.squadSlot = slot;
    saveProfile();
    writeStorage(CHARACTER_KEY, state.character.id);
    if (!state.playerName.trim()) {
      state.playerName = safe.name;
      writeStorage(NAME_KEY, state.playerName);
    }
    Sound.fanfare();
    showTitle();
    announce('Your player is ready.');
  }

  function arcadeCardHtml(action, title, description, meta, accent) {
    return (
      '<button class="arcade-card' +
      (accent ? ' arcade-card--' + accent : '') +
      '" type="button" data-action="' +
      action +
      '">' +
      '<span class="arcade-card-top"><strong>' +
      escapeHtml(title) +
      '</strong><em>' +
      escapeHtml(meta) +
      '</em></span>' +
      '<span class="arcade-card-desc">' +
      escapeHtml(description) +
      '</span>' +
      '</button>'
    );
  }

  function dailyCalendarHtml() {
    const today = todayKey();
    let html = '<div class="daily-calendar" aria-label="Daily streak calendar">';
    for (let offset = -6; offset <= 0; offset += 1) {
      const key = dateKeyOffset(offset);
      const done = profile.dailyHistory.indexOf(key) >= 0;
      const isToday = key === today;
      html +=
        '<div class="daily-day' +
        (done ? ' is-done' : '') +
        (isToday ? ' is-today' : '') +
        '">' +
        '<span>' +
        escapeHtml(weekdayShort(key)) +
        '</span>' +
        '<strong>' +
        (done ? '✓' : new Date(key + 'T12:00:00Z').getUTCDate()) +
        '</strong>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function showLeague() {
    state.overlayReturn = 'title';
    const html =
      '' +
      '<div class="panel panel--wide league-panel">' +
      '  <p class="panel-kicker">Weekly League · Season ' +
      new Date().getUTCFullYear() +
      ' · Week ' +
      currentWeekNumber() +
      '</p>' +
      '  <h2 class="result-heading">This week\'s table</h2>' +
      '  <p class="result-sub">The weekly board resets every Monday at 00:00 UTC. Play a match this week to enter.</p>' +
      '  <div class="division-legend">' +
      '    <span><strong>Champions</strong> 5/5</span><span><strong>Gold</strong> 4/5</span><span><strong>Silver</strong> 3/5</span><span><strong>Bronze</strong> 2/5</span><span><strong>Prospect</strong> 0-1</span>' +
      '  </div>' +
      '  <div class="board-list league-list" id="league-list" aria-live="polite" tabindex="0" aria-label="Weekly league table"><p class="board-loading">Loading this week\'s table...</p></div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="arcade-return" data-autofocus>Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'league' });
    fetch('/api/leaderboard?period=weekly&limit=50', { headers: { Accept: 'application/json' } })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('league unavailable');
        }
        return response.json();
      })
      .then(function (payload) {
        const entries = payload.entries || [];
        const list = document.getElementById('league-list');
        if (!list) {
          return;
        }
        if (!entries.length) {
          list.innerHTML = '<p class="board-loading">No weekly scores yet. Be the first to play this week.</p>';
          return;
        }
        const mine = entries.find(function (entry) {
          return entry.name === state.playerName;
        });
        const note = mine
          ? '<p class="league-me">Your week: <strong>#' +
            mine.rank +
            '</strong> · ' +
            mine.score +
            '/5 · ' +
            formatTime(mine.durationMs) +
            ' · ' +
            divisionForScore(mine.score) +
            ' division</p>'
          : '<p class="league-me">Your name is not on this week\'s table yet.</p>';
        list.innerHTML = note + boardRows(entries.slice(0, 10));
      })
      .catch(function () {
        const list = document.getElementById('league-list');
        if (list) {
          list.innerHTML = '<p class="board-loading">The weekly table is unavailable right now.</p>';
        }
      });
  }

  function showRivals() {
    const beaten = profile.rivalsBeaten;
    const rows = RIVALS.map(function (rival, index) {
      const isBeaten = beaten.indexOf(rival.id) >= 0;
      const unlocked = isBeaten || index === 0 || beaten.indexOf(RIVALS[index - 1].id) >= 0;
      const character = characterById(rival.id);
      return (
        '<div class="rival-card' +
        (isBeaten ? ' is-beaten' : '') +
        (unlocked ? '' : ' is-locked') +
        '">' +
        '<span class="rival-face" style="background:' +
        character.kit +
        ';color:' +
        character.accent +
        '">' +
        escapeHtml(character.name.charAt(0)) +
        '</span>' +
        '<div class="rival-copy"><strong>' +
        escapeHtml(rival.name) +
        ' <em>' +
        escapeHtml(rival.nickname) +
        '</em></strong><span>' +
        escapeHtml(rival.taunt) +
        '</span></div>' +
        '<div class="rival-action">' +
        (unlocked
          ? '<button class="btn ' +
            (isBeaten ? 'btn-secondary' : 'btn-primary') +
            ' btn-compact" type="button" data-action="rival-start" data-rival="' +
            rival.id +
            '">' +
            (isBeaten ? 'Rematch' : 'Challenge') +
            '</button>'
          : '<span class="rival-locked">Beat ' + escapeHtml(RIVALS[index - 1].name) + ' first</span>') +
        '</div>' +
        '</div>'
      );
    }).join('');
    const html =
      '' +
      '<div class="panel panel--wide rivals-panel">' +
      '  <p class="panel-kicker">Rival Keepers</p>' +
      '  <h2 class="result-heading">The keeper ladder</h2>' +
      '  <p class="result-sub">' +
      beaten.length +
      ' of ' +
      RIVALS.length +
      ' rivals beaten. Each win pays coins. Beat all five for a big bonus.</p>' +
      '  <div class="rival-list">' +
      rows +
      '</div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="arcade-return" data-autofocus>Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'rivals' });
  }

  function showSquadBuilder() {
    const slot = state.squadSlot === 'goalie' ? 'goalie' : 'striker';
    state.squadSlot = slot;
    const striker = squadCharacter('striker');
    const goalie = squadCharacter('goalie');
    const roster = allCharacters()
      .map(function (character) {
        const active = profile.squad[slot] === character.id;
        return (
          '<button class="squad-roster-card' +
          (active ? ' is-selected' : '') +
          '" type="button" data-action="squad-builder-hero" data-character="' +
          character.id +
          '">' +
          '<span class="squad-roster-dot" style="background:' +
          character.kit +
          ';border-color:' +
          character.accent +
          '"></span>' +
          '<strong>' +
          escapeHtml(character.shortName) +
          '</strong>' +
          '<span>' +
          escapeHtml(character.code) +
          ' · ' +
          escapeHtml(character.trait) +
          '</span>' +
          '</button>'
        );
      })
      .join('');
    const html =
      '' +
      '<div class="panel panel--wide squad-panel">' +
      '  <p class="panel-kicker">Two-Hero Squad</p>' +
      '  <h2 class="result-heading">Build your Alternate squad</h2>' +
      '  <p class="result-sub">Pick one hero for striker rounds and one for goalie rounds. Both keep their own level and gear look.</p>' +
      '  <div class="squad-builder-slots">' +
      '    <button class="squad-slot-card' +
      (slot === 'striker' ? ' is-active' : '') +
      '" type="button" data-action="squad-builder-slot" data-slot="striker"><span>STRIKER</span><strong>' +
      escapeHtml(striker.name) +
      '</strong><em>' +
      escapeHtml(striker.trait) +
      '</em></button>' +
      '    <button class="squad-slot-card' +
      (slot === 'goalie' ? ' is-active' : '') +
      '" type="button" data-action="squad-builder-slot" data-slot="goalie"><span>GOALIE</span><strong>' +
      escapeHtml(goalie.name) +
      '</strong><em>' +
      escapeHtml(goalie.trait) +
      '</em></button>' +
      '  </div>' +
      '  <p class="score-label">Choose your ' +
      (slot === 'goalie' ? 'goalie' : 'striker') +
      '</p>' +
      '  <div class="squad-roster">' +
      roster +
      '</div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="squad-use-alternate">Use squad in Alternate mode</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="arcade-return">Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'squad' });
  }

  function showStyle() {
    const level = profileLevel();
    const rows = CELEBRATIONS.map(function (item) {
      const unlocked = level >= item.level;
      const equipped = profile.celebration === item.id;
      return (
        '<button class="style-card' +
        (equipped ? ' is-equipped' : '') +
        (unlocked ? '' : ' is-locked') +
        '" type="button" data-action="celebration" data-celebration="' +
        item.id +
        '"' +
        (unlocked ? '' : ' disabled') +
        '>' +
        '<span class="style-emoji">' +
        (equipped ? '★' : unlocked ? '✓' : 'LV') +
        '</span>' +
        '<strong>' +
        escapeHtml(item.name) +
        '</strong>' +
        '<span>' +
        (unlocked ? item.text : 'Unlocks at profile level ' + item.level) +
        '</span>' +
        '</button>'
      );
    }).join('');
    const html =
      '' +
      '<div class="panel panel--wide style-panel">' +
      '  <p class="panel-kicker">Style &amp; Emotes</p>' +
      '  <h2 class="result-heading">Celebration wheel</h2>' +
      '  <p class="result-sub">Profile level <strong>' +
      level +
      '</strong>. Earn hero XP by playing matches and level up to unlock new celebrations.</p>' +
      '  <div class="style-grid">' +
      rows +
      '</div>' +
      '  <p class="score-hint">Your chosen celebration appears after every goal or save. Share your result card from the full-time screen.</p>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="arcade-return" data-autofocus>Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'style' });
  }

  function showAchievements() {
    const rows = ACHIEVEMENTS.map(function (def) {
      const unlocked = profile.achievements.indexOf(def.id) >= 0;
      const value = achievementValue(def);
      const percent = Math.min(100, Math.round((value / def.target) * 100));
      return (
        '<div class="achievement-card' +
        (unlocked ? ' is-unlocked' : '') +
        '">' +
        '<span class="achievement-mark">' +
        (unlocked ? '✓' : '·') +
        '</span>' +
        '<div class="achievement-copy"><strong>' +
        escapeHtml(def.name) +
        '</strong><span>' +
        escapeHtml(def.description) +
        '</span>' +
        '<div class="achievement-progress"><span style="width:' +
        percent +
        '%"></span></div></div>' +
        '<span class="achievement-reward">' +
        (unlocked ? 'Unlocked' : Math.min(value, def.target) + '/' + def.target + ' · ' + def.reward + ' coins') +
        '</span>' +
        '</div>'
      );
    }).join('');
    const html =
      '' +
      '<div class="panel panel--wide achievements-panel">' +
      '  <p class="panel-kicker">Achievements</p>' +
      '  <h2 class="result-heading">Badge cabinet</h2>' +
      '  <p class="result-sub">' +
      profile.achievements.length +
      ' of ' +
      ACHIEVEMENTS.length +
      ' unlocked. Badges pay coins automatically.</p>' +
      '  <div class="achievement-list" tabindex="0" aria-label="Achievement badges">' +
      rows +
      '</div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="arcade-return" data-autofocus>Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'achievements' });
  }

  function showDailyPanel() {
    const today = todayKey();
    const done = profile.dailyHistory.indexOf(today) >= 0;
    const venue = VENUES[hashString('daily-venue:' + today) % VENUES.length];
    const nextStreak = done
      ? profile.dailyStreak + 1
      : profile.lastDailyDate === dateKeyOffset(-1)
        ? profile.dailyStreak + 1
        : 1;
    const nextReward = 20 + Math.min(7, Math.max(1, nextStreak)) * 5;
    const html =
      '' +
      '<div class="panel daily-panel">' +
      '  <p class="panel-kicker">Daily Challenge</p>' +
      '  <h2 class="result-heading">Today\'s shootout</h2>' +
      '  <p class="result-sub">Everyone gets the same seeded questions today. It always uses <strong>Striker</strong>, <strong>Mixed</strong> questions and <strong>' +
      escapeHtml(venue.name) +
      '</strong>.</p>' +
      dailyCalendarHtml() +
      '  <div class="daily-stats">' +
      '    <div class="stat"><span class="stat-label">Daily streak</span><span class="stat-value is-accent">' +
      profile.dailyStreak +
      '</span></div>' +
      '    <div class="stat"><span class="stat-label">Today</span><span class="stat-value ' +
      (done ? 'is-green' : '') +
      '">' +
      (done ? 'Played' : 'Ready') +
      '</span></div>' +
      '    <div class="stat"><span class="stat-label">Next reward</span><span class="stat-value">' +
      nextReward +
      ' coins</span></div>' +
      '  </div>' +
      '  <p class="score-hint">Correct answers earn coins as usual. Finish today\'s challenge to build the streak.</p>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="daily-start">' +
      (done ? 'Replay today' : "Play today's challenge") +
      '</button>' +
      '    <button class="btn btn-ghost" type="button" data-action="arcade-return">Back to the Arcade</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'daily' });
  }

  function showArcade() {
    restoreSpecialPrefs();
    state.overlayReturn = 'title';
    const beaten = profile.rivalsBeaten.length;
    const totalAchievements = ACHIEVEMENTS.length;
    const doneAchievements = profile.achievements.length;
    const today = todayKey();
    const dailyDone = profile.dailyHistory.indexOf(today) >= 0;
    const celebration =
      CELEBRATIONS.find(function (item) {
        return item.id === profile.celebration;
      }) || CELEBRATIONS[0];
    const html =
      '' +
      '<div class="panel panel--wide arcade-panel">' +
      '  <p class="panel-kicker">Game Arcade</p>' +
      '  <h2 class="result-heading">Pick your challenge</h2>' +
      '  <p class="result-sub">' +
      profile.coins +
      ' coins · ' +
      profile.trophies +
      ' trophies · Daily streak ' +
      profile.dailyStreak +
      '</p>' +
      '  <div class="arcade-grid">' +
      arcadeCardHtml(
        'cup',
        'Cup Tournament',
        'Three matches. Win the quarter-final, semi-final and final.',
        'Trophies ' + profile.trophies,
        'gold'
      ) +
      arcadeCardHtml(
        'daily-panel',
        'Daily Challenge',
        'Fixed questions for everyone. Build a daily streak.',
        dailyDone ? 'Done today' : 'Play today',
        'green'
      ) +
      arcadeCardHtml(
        'trick-start',
        'Trick Shots',
        'Five targets, no questions. Chase a perfect round.',
        'Best ' + profile.trickBest + '/5',
        'gold'
      ) +
      arcadeCardHtml(
        'duel-setup',
        'Friend Duel',
        'Two players, one device. Post your score, then pass it over.',
        'Wins ' + profile.duelWins,
        'blue'
      ) +
      arcadeCardHtml(
        'rivals-panel',
        'Rival Keepers',
        'Beat five rival keepers and unlock rewards.',
        beaten + '/5 beaten',
        'red'
      ) +
      arcadeCardHtml(
        'league-panel',
        'Weekly League',
        "See this week's table, divisions and season reset.",
        'Week ' + currentWeekNumber(),
        'blue'
      ) +
      arcadeCardHtml(
        'achievements-panel',
        'Achievements',
        'Badges for goals, saves, streaks, cups and tricks.',
        doneAchievements + '/' + totalAchievements,
        'gold'
      ) +
      arcadeCardHtml(
        'style-panel',
        'Style & Emotes',
        'Choose an unlocked celebration for goals and saves.',
        celebration.name,
        'green'
      ) +
      arcadeCardHtml(
        'squad-manage',
        'Two-Hero Squad',
        'Pick a separate striker and goalie for Alternate mode.',
        squadCharacter('striker').shortName + ' + ' + squadCharacter('goalie').shortName,
        'blue'
      ) +
      '  </div>' +
      '  <div class="arcade-footer">' +
      '    <button class="btn btn-ghost btn-compact" type="button" data-action="toggle-commentary">Commentary: ' +
      (state.commentary ? 'On' : 'Off') +
      '</button>' +
      '    <button class="btn btn-primary" type="button" data-action="arcade-back" data-autofocus>Back to the team sheet</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'arcade' });
  }

  function showGearShop() {
    state.overlayReturn = 'title';
    const gear = equippedGear();
    const cards = GEAR.map(function (item) {
      const owned = profile.gearOwned.indexOf(item.id) >= 0;
      const equipped = profile.gear === item.id;
      let actionHtml = '';
      if (equipped) {
        actionHtml = '<button class="btn btn-ghost btn-compact" type="button" disabled>Equipped</button>';
      } else if (owned) {
        actionHtml =
          '<button class="btn btn-secondary btn-compact" type="button" data-action="gear-equip" data-gear="' +
          item.id +
          '">Equip</button>';
      } else if (profile.coins >= item.cost) {
        actionHtml =
          '<button class="btn btn-primary btn-compact" type="button" data-action="gear-buy" data-gear="' +
          item.id +
          '">Buy · ' +
          item.cost +
          '</button>';
      } else {
        actionHtml =
          '<button class="btn btn-ghost btn-compact" type="button" disabled>Need ' +
          (item.cost - profile.coins) +
          ' more</button>';
      }
      return (
        '<div class="gear-card' +
        (equipped ? ' is-equipped' : '') +
        '">' +
        '<div class="gear-swatch" style="--gear-accent:' +
        item.accent +
        ';--gear-boot:' +
        (item.bootColor || '#f4f6f8') +
        ';--gear-glove:' +
        (item.gloveColor || '#f4f6f8') +
        '"><span></span></div>' +
        '<div class="gear-copy"><strong>' +
        escapeHtml(item.name) +
        '</strong><span>' +
        escapeHtml(item.perk) +
        '</span></div>' +
        '<div class="gear-action">' +
        actionHtml +
        '</div>' +
        '</div>'
      );
    }).join('');
    const html =
      '' +
      '<div class="panel panel--wide gear-panel">' +
      '  <p class="panel-kicker">Boot room</p>' +
      '  <h2 class="result-heading">Boots &amp; gloves</h2>' +
      '  <p class="result-sub">You have <strong>' +
      profile.coins +
      ' coins</strong>. Gear is cosmetic plus a small coin bonus. No real-money purchases.</p>' +
      '  <div class="gear-list">' +
      cards +
      '</div>' +
      '  <p class="gear-current">Wearing: <strong>' +
      escapeHtml(gear.name) +
      '</strong> · ' +
      escapeHtml(gear.perk) +
      '</p>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="gear-back" data-autofocus>Back to the team sheet</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'gear' });
  }

  function showHowTo() {
    state.overlayReturn = 'title';
    const html =
      '' +
      '<div class="panel help-panel">' +
      '  <p class="panel-kicker">How to play</p>' +
      '  <h2 class="result-heading">Your matchday guide</h2>' +
      '  <p class="result-sub">A best-of-five penalty shootout with questions, aiming, power-ups, coins, a cup run and an Arcade full of extra challenges.</p>' +
      '  <div class="how-list">' +
      '    <div class="how-item"><span class="how-num">1</span><p><strong>Build your team sheet.</strong> Pick <strong>Striker</strong>, <strong>Goalie</strong> or <strong>Alternate</strong> (roles swap each round). Choose one of ten stars or create your own player, pick a question mode and choose a stadium. In Alternate mode, tap the ST or GK squad chip to give the striker and goalie different heroes.</p></div>' +
      '    <div class="how-item"><span class="how-num">2</span><p><strong>Answer the question.</strong> Tap one of three answers before the ten-second clock runs out. Keyboard players can use 1, 2, 3 or A, B, C.</p></div>' +
      '    <div class="how-item"><span class="how-num">3</span><p><strong>Correct? Aim.</strong> Flick or tap a goal zone. Strikers choose left / centre / right and high / low. Goalies choose left / centre / right and up / stay. The gold trail shows your target; the aim clock lasts five seconds. No pick defaults to low or stay.</p></div>' +
      '    <div class="how-item"><span class="how-num">4</span><p><strong>Watch the wall.</strong> Some striker rounds put a defender wall over the low zones. Shoot a corner, or use a <strong>Wall Breaker</strong> power-up to scatter them.</p></div>' +
      '    <div class="how-item"><span class="how-num">5</span><p><strong>Grow your streak.</strong> Correct answers build a streak and earn coins. At streak 2, 4 and 5 you earn power-up cards: <strong>Slow-Mo</strong>, <strong>Magnet Ball</strong> or <strong>Wall Breaker</strong>. Hit the SCOUT zone or the +10 trick-shot target for bonus coins.</p></div>' +
      '    <div class="how-item"><span class="how-num">6</span><p><strong>Spend coins on gear.</strong> Open <strong>Gear</strong> to buy boots and gloves. Win the <strong>Cup</strong> inside the Arcade (quarter-final, semi-final, final) to lift a trophy and unlock Golden Gear. Every match also earns hero XP.</p></div>' +
      '    <div class="how-item"><span class="how-num">7</span><p><strong>Win best of five.</strong> Three or more correct answers wins a match. Wrong answers and timeouts skip the aim, but your character still kicks or dives and loses the round. The leaderboard ranks by correct answers, then spelling answers, then fastest total answer time.</p></div>' +
      '    <div class="how-item"><span class="how-num">8</span><p><strong>Explore the Arcade.</strong> Open <strong>Arcade</strong> for the Cup, <strong>Daily Challenge</strong>, six-zone <strong>Trick Shots</strong>, local <strong>Friend Duel</strong>, five <strong>Rival Keepers</strong>, the <strong>Weekly League</strong>, <strong>Achievements</strong>, <strong>Style &amp; Emotes</strong> and the <strong>Two-Hero Squad</strong> builder.</p></div>' +
      '    <div class="how-item"><span class="how-num">9</span><p><strong>Level up and show off.</strong> Hero XP unlocks levels; profile levels unlock celebrations. Achievements pay coins automatically. Daily streaks and the weekly league add bonus rewards. Open the full-time result to download or share a score card. The house icon on the HUD and menus goes home with a fresh reload.</p></div>' +
      '  </div>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="howto-back" data-autofocus>Back to the team sheet</button>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'howto' });
  }

  function showOverlay(html, options) {
    const opts = options || {};
    overlayEl.innerHTML = html;
    overlayEl.dataset.screen = opts.screen || '';
    overlayEl.classList.toggle('is-title', Boolean(opts.title));
    overlayEl.classList.remove('is-hidden');
    overlayEl.scrollTop = 0;
    if (overlayHomeButton) {
      overlayHomeButton.classList.toggle('is-hidden', Boolean(opts.title));
    }
    const focusTarget = overlayEl.querySelector('[data-autofocus]');
    if (focusTarget && !coarsePointer) {
      window.setTimeout(function () {
        try {
          focusTarget.focus({ preventScroll: true });
        } catch (error) {}
      }, 60);
    }
  }

  function hideOverlay() {
    overlayEl.classList.add('is-hidden');
    overlayEl.classList.remove('is-title');
    overlayEl.innerHTML = '';
    delete overlayEl.dataset.screen;
    if (overlayHomeButton) {
      overlayHomeButton.classList.add('is-hidden');
    }
  }

  function roleOptionHtml(roleId) {
    const role = PLAY_ROLES[roleId];
    if (!role) {
      return '';
    }
    const selected = state.playRole === roleId;
    let icon;
    if (roleId === 'striker') {
      icon =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 6.5l3.4 2.5-1.3 4h-4.2l-1.3-4L12 6.5z" fill="currentColor"/><path d="M8.5 12.2l-2 2.8M15.5 12.2l2 2.8M12 15.8v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
    } else if (roleId === 'goalie') {
      icon =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 13V8.5a1.7 1.7 0 0 1 3.4 0V12M10.4 12V7.5a1.7 1.7 0 0 1 3.4 0V12M13.8 12V8.5a1.7 1.7 0 0 1 3.4 0V14c0 3.6-2.3 5.7-5.7 5.7h-.8c-1.8 0-3.2-1-4.1-2.5l-2-3.4a1.6 1.6 0 0 1 2.7-1.7L8 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    } else {
      icon =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h12l-3-3M20 16H8l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return (
      '<button class="role-option' +
      (selected ? ' is-selected' : '') +
      '" type="button" data-action="role" data-role="' +
      roleId +
      '" aria-pressed="' +
      selected +
      '">' +
      '<span class="role-icon">' +
      icon +
      '</span>' +
      '<span class="role-copy"><strong>' +
      role.label +
      '</strong><small>' +
      role.description +
      '</small></span>' +
      '</button>'
    );
  }

  function modeOptionHtml(modeId) {
    const mode = QUESTION_MODES[modeId];
    if (!mode) {
      return '';
    }
    const selected = state.questionMode === modeId;
    return (
      '<button class="mode-option' +
      (selected ? ' is-selected' : '') +
      '" type="button" data-action="mode" data-mode="' +
      modeId +
      '" aria-pressed="' +
      selected +
      '" title="' +
      escapeHtml(mode.description) +
      '">' +
      escapeHtml(mode.label) +
      '</button>'
    );
  }

  function venueOptionHtml(venueId) {
    const venue = VENUE_BY_ID[venueId];
    if (!venue) {
      return '';
    }
    const selected = state.venueId === venueId;
    return (
      '<button class="venue-option' +
      (selected ? ' is-selected' : '') +
      '" type="button" data-action="venue" data-venue="' +
      venueId +
      '" aria-pressed="' +
      selected +
      '" title="' +
      escapeHtml(venue.description + ' ' + venue.quirk + '.') +
      '">' +
      escapeHtml(venue.short) +
      '</button>'
    );
  }

  function squadRowHtml() {
    if (state.playRole !== 'alternate') {
      return '';
    }
    const striker = squadCharacter('striker');
    const goalie = squadCharacter('goalie');
    return (
      '<div class="squad-row" role="group" aria-label="Choose your alternate-role squad">' +
      '<span class="squad-row-label">Squad</span>' +
      '<button class="squad-chip' +
      (state.squadSlot === 'striker' ? ' is-selected' : '') +
      '" type="button" data-action="squad-slot" data-slot="striker" aria-pressed="' +
      (state.squadSlot === 'striker') +
      '"><span class="squad-dot" style="background:' +
      striker.kit +
      '"></span><strong>ST</strong> ' +
      escapeHtml(striker.shortName) +
      '</button>' +
      '<button class="squad-chip' +
      (state.squadSlot === 'goalie' ? ' is-selected' : '') +
      '" type="button" data-action="squad-slot" data-slot="goalie" aria-pressed="' +
      (state.squadSlot === 'goalie') +
      '"><span class="squad-dot" style="background:' +
      goalie.kit +
      '"></span><strong>GK</strong> ' +
      escapeHtml(goalie.shortName) +
      '</button>' +
      '</div>'
    );
  }

  function characterCardHtml(character) {
    const selected = state.character.id === character.id;
    const roleCode = character.roleLabel === 'Goalkeeper' ? 'GK' : character.roleLabel === 'Midfielder' ? 'MID' : 'ST';
    return (
      '<button class="character-card' +
      (selected ? ' is-selected' : '') +
      '" type="button" data-action="character" data-character="' +
      character.id +
      '" aria-pressed="' +
      selected +
      '" aria-label="Choose ' +
      escapeHtml(character.name) +
      ', ' +
      escapeHtml(character.country) +
      ', ' +
      roleCode +
      '">' +
      '<canvas class="character-avatar" width="56" height="56" aria-hidden="true"></canvas>' +
      '<span class="character-name">' +
      escapeHtml(character.shortName) +
      '</span>' +
      '<span class="character-code">' +
      escapeHtml(character.code) +
      ' · #' +
      character.number +
      ' · ' +
      roleCode +
      '</span>' +
      '<span class="character-trait">' +
      escapeHtml(character.trait) +
      '</span>' +
      '<span class="character-level">LV ' +
      heroLevelFor(character.id) +
      '</span>' +
      '</button>'
    );
  }

  function createPlayerCardHtml() {
    const hasCustom = Boolean(profile.custom);
    return (
      '<button class="character-card character-card--create" type="button" data-action="create-player" aria-label="' +
      (hasCustom ? 'Edit your player' : 'Create your player') +
      '">' +
      '<span class="create-avatar" aria-hidden="true">+</span>' +
      '<span class="character-name">' +
      (hasCustom ? 'Edit' : 'Create') +
      '</span>' +
      '<span class="character-code">Your player</span>' +
      '<span class="character-trait">' +
      (hasCustom ? 'Tweak your kit' : 'Build a hero') +
      '</span>' +
      '</button>'
    );
  }

  function titleHtml() {
    const playRole = PLAY_ROLES[state.playRole] || PLAY_ROLES.striker;
    const gear = equippedGear();
    const soundLabel = Sound.isMuted() ? 'Sound off' : 'Sound on';
    const startLabel =
      state.playRole === 'alternate'
        ? 'Play alternate roles · ' + squadCharacter('striker').shortName + ' + ' + squadCharacter('goalie').shortName
        : playRole.startLabel + ' with ' + squadCharacter(state.playRole).shortName;
    return (
      '' +
      '<div class="title-panel">' +
      '  <div class="title-top">' +
      '    <p class="title-kicker">Football School</p>' +
      '    <h1 class="logo"><span class="logo-penalty">PENALTY</span><span class="logo-heroes">HEROES</span></h1>' +
      '    <p class="title-lede">Read the question, beat the clock, then flick to aim. Choose a hero, a side and a question mode.</p>' +
      '    <div class="title-badges">' +
      '      <span class="title-badge">Coins ' +
      profile.coins +
      '</span>' +
      '      <span class="title-badge">Trophies ' +
      profile.trophies +
      '</span>' +
      '      <span class="title-badge">Best streak ' +
      profile.bestStreak +
      '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="title-dock">' +
      '    <div class="role-switch role-switch--three" role="group" aria-label="Choose your role">' +
      roleOptionHtml('striker') +
      roleOptionHtml('goalie') +
      roleOptionHtml('alternate') +
      '</div>' +
      squadRowHtml() +
      '    <div class="mode-row">' +
      '      <span class="mode-label">Questions</span>' +
      '      <div class="mode-switch" role="group" aria-label="Choose question mode">' +
      modeOptionHtml('both') +
      modeOptionHtml('math') +
      modeOptionHtml('spelling') +
      '</div>' +
      '    </div>' +
      '    <div class="mode-row venue-row">' +
      '      <span class="mode-label">Stadium</span>' +
      '      <div class="mode-switch venue-switch" role="group" aria-label="Choose a stadium">' +
      VENUES.map(function (venue) {
        return venueOptionHtml(venue.id);
      }).join('') +
      '</div>' +
      '    </div>' +
      '    <div class="character-strip" role="group" aria-label="Choose your hero">' +
      createPlayerCardHtml() +
      allCharacters().map(characterCardHtml).join('') +
      '</div>' +
      '    <div class="title-toolbar">' +
      '      <label class="name-box" for="player-name"><span>Your name</span><input id="player-name" class="name-input" type="text" value="' +
      escapeHtml(state.playerName) +
      '" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="e.g. Sam the Striker"></label>' +
      '      <button class="sound-chip' +
      (Sound.isMuted() ? ' is-muted' : '') +
      '" type="button" data-action="toggle-sound" aria-pressed="' +
      !Sound.isMuted() +
      '">' +
      soundLabel +
      '</button>' +
      '    </div>' +
      '    <div class="title-actions">' +
      '      <button class="btn btn-primary btn-start" type="button" data-action="start">' +
      '        ' +
      escapeHtml(startLabel) +
      '        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '      </button>' +
      '      <div class="title-secondary title-secondary--four">' +
      '        <button class="btn btn-secondary btn-compact" type="button" data-action="arcade">Arcade</button>' +
      '        <button class="btn btn-secondary btn-compact" type="button" data-action="gear">Gear</button>' +
      '        <button class="btn btn-ghost btn-compact" type="button" data-action="leaderboard">Board</button>' +
      '        <button class="btn btn-ghost btn-compact" type="button" data-action="howto">Help</button>' +
      '      </div>' +
      '    </div>' +
      '    <p class="tiny-print">' +
      (state.playRole === 'alternate'
        ? 'ST ' +
          escapeHtml(squadCharacter('striker').shortName) +
          ' · GK ' +
          escapeHtml(squadCharacter('goalie').shortName) +
          ' · '
        : '') +
      escapeHtml(gear.name) +
      ' · ' +
      escapeHtml(state.venue.quirk) +
      ' · scroll for all heroes</p>' +
      '  </div>' +
      '</div>'
    );
  }

  function renderTitleAvatars() {
    const cards = overlayEl.querySelectorAll('.character-card');
    cards.forEach(function (card) {
      if (!card.dataset.character) {
        return;
      }
      const character = characterById(card.dataset.character);
      const avatar = card.querySelector('.character-avatar');
      if (avatar) {
        Art.drawAvatar(avatar, character, 56);
      }
    });
  }

  function reloadHome() {
    const home = new URL('./', window.location.href);
    home.searchParams.set('v', String(Date.now()));
    window.location.assign(home.href);
  }

  function clearModeState(keep) {
    if (keep !== 'cup') {
      state.cup = null;
    }
    if (keep !== 'daily') {
      state.daily = null;
      state.dailyReturn = null;
    }
    if (keep !== 'duel') {
      state.duel = null;
      state.duelReturn = null;
    }
    if (keep !== 'rival') {
      state.rivalId = null;
      state.rivalResult = null;
      state.rivalReturn = null;
    }
    if (keep !== 'trick') {
      state.trickMode = false;
      state.trickReturn = null;
    }
  }

  function restoreSpecialPrefs() {
    let restored = false;
    if (state.dailyReturn) {
      state.playRole = state.dailyReturn.playRole;
      state.questionMode = state.dailyReturn.questionMode;
      state.venueId = state.dailyReturn.venueId;
      state.venue = VENUE_BY_ID[state.venueId] || VENUES[0];
      state.squadSlot = state.dailyReturn.squadSlot;
      state.role = state.playRole === 'alternate' ? 'striker' : state.playRole;
      state.character = squadCharacter(state.squadSlot);
      state.dailyReturn = null;
      state.daily = null;
      restored = true;
    }
    if (state.rivalReturn) {
      state.playRole = state.rivalReturn.playRole;
      state.questionMode = state.rivalReturn.questionMode;
      state.venueId = state.rivalReturn.venueId;
      state.venue = VENUE_BY_ID[state.venueId] || VENUES[0];
      state.squadSlot = state.rivalReturn.squadSlot;
      state.role = state.playRole === 'alternate' ? 'striker' : state.playRole;
      state.character = squadCharacter(state.squadSlot);
      state.rivalReturn = null;
      state.rivalId = null;
      state.rivalResult = null;
      restored = true;
    }
    if (state.duelReturn) {
      state.playRole = state.duelReturn.playRole;
      state.questionMode = state.duelReturn.questionMode;
      state.venueId = state.duelReturn.venueId;
      state.venue = VENUE_BY_ID[state.venueId] || VENUES[0];
      state.squadSlot = state.duelReturn.squadSlot;
      state.role = state.playRole === 'alternate' ? 'striker' : state.playRole;
      state.character = squadCharacter(state.squadSlot);
      state.duelReturn = null;
      state.duel = null;
      restored = true;
    }
    if (state.trickReturn) {
      state.playRole = state.trickReturn.playRole;
      state.questionMode = state.trickReturn.questionMode;
      state.venueId = state.trickReturn.venueId;
      state.venue = VENUE_BY_ID[state.venueId] || VENUES[0];
      state.squadSlot = state.trickReturn.squadSlot;
      state.role = state.playRole === 'alternate' ? 'striker' : state.playRole;
      state.character = squadCharacter(state.squadSlot);
      state.trickReturn = null;
      state.trickMode = false;
      restored = true;
    }
    return restored;
  }

  function showTitle() {
    const wasTitle = state.mode === 'title';
    restoreSpecialPrefs();
    if (state.playRole !== 'alternate') {
      state.squadSlot = state.playRole;
    }
    if (state.squadSlot !== 'striker' && state.squadSlot !== 'goalie') {
      state.squadSlot = 'striker';
    }
    state.character = squadCharacter(state.squadSlot);
    state.mode = 'title';
    state.phase = 'idle';
    state.round = null;
    state.outcome = null;
    state.paused = false;
    state.particles = [];
    state.ripple = null;
    state.frozenLayout = null;
    state.overlayReturn = 'title';
    state.aimLayout = null;
    state.aimStart = 0;
    state.aimZone = null;
    state.aimDrag = null;
    state.wall = null;
    state.bonusTarget = null;
    state.scoutZone = null;
    state.roundBonus = null;
    hideAim();
    hideRoleCallout();
    hideCommentary();
    hideCelebration();
    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (error) {}
    }
    hideBanner();
    hideOverlay();
    setHudVisible(false);
    questionEl.classList.add('is-hidden');
    if (!wasTitle) {
      Sound.stopMusic();
      if (Sound.isUnlocked()) {
        Sound.startMusic('title');
      }
    }
    showOverlay(titleHtml(), { title: true, screen: 'title' });
    renderTitleAvatars();
    updateSoundUi();
    const selectedCard = overlayEl.querySelector('.character-card.is-selected');
    if (
      selectedCard &&
      selectedCard.parentElement &&
      selectedCard.parentElement.classList.contains('character-strip')
    ) {
      window.requestAnimationFrame(function () {
        try {
          const strip = selectedCard.parentElement;
          const cardLeft = selectedCard.offsetLeft;
          const cardRight = cardLeft + selectedCard.offsetWidth;
          const viewLeft = strip.scrollLeft;
          const viewRight = viewLeft + strip.clientWidth;
          if (cardLeft < viewLeft + 8) {
            strip.scrollLeft = Math.max(0, cardLeft - 12);
          } else if (cardRight > viewRight - 8) {
            strip.scrollLeft = cardRight - strip.clientWidth + 12;
          }
        } catch (error) {}
      });
    }
    announce('Penalty Heroes. Choose a role and a hero, then start the shootout.');
  }

  function pauseGame(silent) {
    if (state.mode !== 'match' || state.paused) {
      return;
    }
    state.paused = true;
    state.pausedAt = performance.now();
    if (!silent) {
      Sound.click();
    }
    renderPauseOverlay();
  }

  function resumeGame() {
    if (!state.paused) {
      return;
    }
    const delta = performance.now() - state.pausedAt;
    state.roundStart += delta;
    state.resolveStart += delta;
    if (state.aimStart) {
      state.aimStart += delta;
    }
    if (state.ripple) {
      state.ripple.start += delta;
    }
    if (state.phase === 'aim') {
      state.aimDrag = null;
      resetAimTrail();
    }
    state.paused = false;
    hideOverlay();
    Sound.click();
    announce('Game resumed.');
  }

  function renderPauseOverlay() {
    state.overlayReturn = 'pause';
    const html =
      '' +
      '<div class="panel">' +
      '  <p class="panel-kicker">Paused</p>' +
      '  <h2 class="result-heading">Take a breath</h2>' +
      '  <p class="result-sub">The clock is stopped. ' +
      escapeHtml(state.character.name) +
      ' is ready when you are.</p>' +
      '  <div class="actions">' +
      '    <button class="btn btn-primary" type="button" data-action="resume" data-autofocus>Keep playing</button>' +
      '    <div class="actions-row actions-row--three">' +
      '      <button class="btn btn-secondary btn-compact" type="button" data-action="pause-restart">Restart</button>' +
      '      <button class="btn btn-secondary btn-compact" type="button" data-action="toggle-sound">Sound</button>' +
      '      <button class="btn btn-ghost btn-compact" type="button" data-action="title">Quit</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    showOverlay(html, { title: false, screen: 'pause' });
  }

  function handleAction(action, target) {
    if (!action) {
      return;
    }
    if (action === 'home') {
      Sound.ensure();
      Sound.click();
      reloadHome();
      return;
    }
    if (action === 'start') {
      const input = document.getElementById('player-name');
      if (input && input.value.trim()) {
        state.playerName = input.value.trim();
        writeStorage(NAME_KEY, state.playerName);
      }
      clearModeState(null);
      startMatch();
    } else if (action === 'trick-start') {
      hideOverlay();
      startTrickShots();
    } else if (action === 'duel-setup') {
      showDuelSetup();
    } else if (action === 'duel-start') {
      startDuel();
    } else if (action === 'duel-next') {
      if (state.duel && state.duel.active) {
        state.duel.turn = 1;
        state.character = characterById(state.duel.heroes[1]);
        hideOverlay();
        state.paused = false;
        startMatch();
        commentarySay(state.duel.names[1] + ', your turn!', { priority: true });
      }
    } else if (action === 'duel-again') {
      if (state.duel) {
        state.duel.results = [];
        state.duel.complete = false;
        state.duel.turn = 0;
        state.character = characterById(state.duel.heroes[0]);
        hideOverlay();
        state.paused = false;
        startMatch();
      }
    } else if (action === 'daily-panel') {
      showDailyPanel();
    } else if (action === 'achievements-panel') {
      showAchievements();
    } else if (action === 'league-panel') {
      showLeague();
    } else if (action === 'rivals-panel') {
      showRivals();
    } else if (action === 'rival-start' && target) {
      startRival(target.dataset.rival);
    } else if (action === 'rival-retry') {
      if (state.rivalResult) {
        startRival(state.rivalResult.id);
      }
    } else if (action === 'rival-next') {
      if (state.rivalResult) {
        const index = RIVALS.findIndex(function (rival) {
          return rival.id === state.rivalResult.id;
        });
        if (RIVALS[index + 1]) {
          startRival(RIVALS[index + 1].id);
        }
      }
    } else if (action === 'style-panel') {
      showStyle();
    } else if (action === 'share-result') {
      shareResult();
    } else if (action === 'celebration' && target) {
      const item = CELEBRATIONS.find(function (celebration) {
        return celebration.id === target.dataset.celebration;
      });
      if (item && celebrationUnlocked(item)) {
        profile.celebration = item.id;
        state.celebration = item.id;
        saveProfile();
        Sound.correct();
        showStyle();
      }
    } else if (action === 'daily-start' || action === 'daily-replay') {
      hideOverlay();
      state.paused = false;
      startDaily();
    } else if (action === 'squad-manage') {
      showSquadBuilder();
    } else if (action === 'squad-builder-slot' && target) {
      state.squadSlot = target.dataset.slot === 'goalie' ? 'goalie' : 'striker';
      showSquadBuilder();
    } else if (action === 'squad-builder-hero' && target) {
      const character = characterById(target.dataset.character);
      const slot = state.squadSlot === 'goalie' ? 'goalie' : 'striker';
      profile.squad[slot] = character.id;
      saveProfile();
      state.character = character;
      writeStorage(CHARACTER_KEY, character.id);
      showSquadBuilder();
    } else if (action === 'squad-use-alternate') {
      state.playRole = 'alternate';
      state.role = 'striker';
      state.squadSlot = 'striker';
      state.character = squadCharacter('striker');
      writeStorage(ROLE_KEY, 'alternate');
      showTitle();
    } else if (action === 'arcade') {
      showArcade();
    } else if (action === 'arcade-back') {
      showTitle();
    } else if (action === 'arcade-return') {
      showArcade();
    } else if (action === 'toggle-commentary') {
      state.commentary = !state.commentary;
      writeStorage(COMMENTARY_KEY, state.commentary ? '1' : '0');
      if (!state.commentary) {
        hideCommentary();
        if (window.speechSynthesis) {
          try {
            window.speechSynthesis.cancel();
          } catch (error) {}
        }
      }
      showArcade();
    } else if (action === 'gear') {
      showGearShop();
    } else if (action === 'gear-back') {
      showTitle();
    } else if (action === 'gear-buy' && target) {
      const item = GEAR_BY_ID[target.dataset.gear];
      if (item && profile.gearOwned.indexOf(item.id) < 0) {
        if (profile.coins >= item.cost) {
          profile.coins -= item.cost;
          profile.gearOwned.push(item.id);
          profile.gear = item.id;
          saveProfile();
          Sound.correct();
          showGearShop();
        } else {
          Sound.wrong();
          announce('Not enough coins for ' + item.name + '.');
        }
      }
    } else if (action === 'gear-equip' && target) {
      const item = GEAR_BY_ID[target.dataset.gear];
      if (item && profile.gearOwned.indexOf(item.id) >= 0) {
        profile.gear = item.id;
        saveProfile();
        Sound.click();
        showGearShop();
      }
    } else if (action === 'create-player') {
      showCreator();
    } else if (action === 'creator-cancel') {
      showTitle();
    } else if (action === 'creator-save') {
      saveCreator();
    } else if (action === 'creator-choice' && target) {
      const field = target.dataset.field;
      const value = target.dataset.value;
      if (field && value !== undefined) {
        state.creatorDraft[field] = field === 'kitId' ? value : value;
        const group = target.parentElement;
        if (group) {
          group.querySelectorAll('[data-field="' + field + '"]').forEach(function (item) {
            const selected = item.dataset.value === value;
            item.classList.toggle('is-selected', selected);
            item.setAttribute('aria-pressed', String(selected));
          });
        }
        renderCreatorPreview();
        Sound.click();
      }
    } else if (action === 'role' && target) {
      const role = target.dataset.role;
      if (PLAY_ROLES[role]) {
        state.playRole = role;
        state.role = role === 'alternate' ? 'striker' : role;
        state.squadSlot = role === 'alternate' ? 'striker' : role;
        state.character = squadCharacter(state.squadSlot);
        writeStorage(ROLE_KEY, role);
        showTitle();
      }
    } else if (action === 'character' && target) {
      const character = characterById(target.dataset.character);
      const slot = state.playRole === 'alternate' ? state.squadSlot : state.playRole;
      profile.squad[slot] = character.id;
      saveProfile();
      state.character = character;
      writeStorage(CHARACTER_KEY, character.id);
      showTitle();
    } else if (action === 'squad-slot' && target) {
      const slot = target.dataset.slot === 'goalie' ? 'goalie' : 'striker';
      state.squadSlot = slot;
      state.character = squadCharacter(slot);
      showTitle();
    } else if (action === 'venue' && target) {
      const venue = VENUE_BY_ID[target.dataset.venue];
      if (venue) {
        state.venueId = venue.id;
        state.venue = venue;
        writeStorage(VENUE_KEY, venue.id);
        showTitle();
      }
    } else if (action === 'mode' && target) {
      const mode = target.dataset.mode;
      if (QUESTION_MODES[mode]) {
        state.questionMode = mode;
        writeStorage(MODE_KEY, mode);
        showTitle();
      }
    } else if (action === 'leaderboard') {
      showLeaderboard('all');
    } else if (action === 'board-period' && target) {
      const period = target.dataset.period === 'weekly' ? 'weekly' : 'all';
      const tabs = overlayEl.querySelectorAll('.board-tab');
      tabs.forEach(function (tab) {
        tab.classList.toggle('is-selected', tab.dataset.period === period);
      });
      loadBoard(period);
    } else if (action === 'board-back') {
      if (state.overlayReturn === 'result') {
        renderResult();
      } else {
        showTitle();
      }
    } else if (action === 'howto') {
      showHowTo();
    } else if (action === 'howto-back') {
      showTitle();
    } else if (action === 'resume') {
      resumeGame();
    } else if (action === 'play-again') {
      hideOverlay();
      state.paused = false;
      state.cup = null;
      startMatch();
    } else if (action === 'pause-restart') {
      hideOverlay();
      state.paused = false;
      if (state.trickMode) {
        startTrickShots();
        return;
      }
      if (state.cup && state.cup.active) {
        state.cup.stageWon = false;
        state.cup.failed = false;
        state.cup.complete = false;
        state.cup.rewarded = false;
        state.cup.unlockedGear = false;
      } else {
        state.cup = null;
      }
      startMatch();
    } else if (action === 'cup') {
      const input = document.getElementById('player-name');
      if (input && input.value.trim()) {
        state.playerName = input.value.trim();
        writeStorage(NAME_KEY, state.playerName);
      }
      startCup();
    } else if (action === 'cup-next') {
      if (state.cup && state.cup.active && state.cup.stageWon && state.cup.stage < CUP_STAGES.length - 1) {
        state.cup.stage += 1;
        state.cup.stageWon = false;
        state.cup.failed = false;
        state.cup.complete = false;
        state.cup.rewarded = false;
        state.cup.unlockedGear = false;
        hideOverlay();
        state.paused = false;
        startMatch();
      }
    } else if (action === 'cup-retry') {
      hideOverlay();
      state.paused = false;
      startCup();
    } else if (action === 'title') {
      state.paused = false;
      showTitle();
    } else if (action === 'toggle-sound') {
      Sound.ensure();
      Sound.toggleMute();
      updateSoundUi();
      if (!Sound.isMuted() && state.mode === 'title') {
        Sound.startMusic('title');
      }
    } else if (action === 'skip-save') {
      state.skippedSave = true;
      renderResult();
    } else if (action === 'pause') {
      pauseGame(false);
    }
  }

  overlayEl.addEventListener('click', function (event) {
    const target = event.target.closest('[data-action]');
    if (!target) {
      return;
    }
    event.preventDefault();
    Sound.ensure();
    if (event.target.closest('input')) {
      return;
    }
    handleAction(target.dataset.action, target);
  });

  overlayEl.addEventListener('input', function (event) {
    if (!event.target) {
      return;
    }
    if (event.target.id === 'player-name') {
      state.playerName = event.target.value;
    } else if (event.target.id === 'creator-name' && state.creatorDraft) {
      state.creatorDraft.name = event.target.value;
      renderCreatorPreview();
    } else if (event.target.id === 'creator-number' && state.creatorDraft) {
      state.creatorDraft.number = Number.parseInt(event.target.value, 10) || 1;
      renderCreatorPreview();
    }
  });

  overlayEl.addEventListener('submit', function (event) {
    if (event.target && event.target.id === 'score-form') {
      event.preventDefault();
      submitScore();
    }
  });

  questionChoicesEl.addEventListener('click', function (event) {
    const button = event.target.closest('.choice');
    if (!button) {
      return;
    }
    chooseAnswer(Number(button.dataset.index));
  });

  aimEl.addEventListener('pointerdown', onAimPointerDown);
  window.addEventListener('pointermove', onAimPointerMove, { passive: false });
  window.addEventListener('pointerup', onAimPointerUp, { passive: false });
  window.addEventListener('pointercancel', onAimPointerCancel);
  aimGridEl.addEventListener('click', function (event) {
    if (state.phase !== 'aim') {
      return;
    }
    const button = event.target.closest('.aim-zone');
    if (button) {
      resolveAim(button.dataset.zone);
    }
  });

  aimPowersEl.addEventListener('click', function (event) {
    const button = event.target.closest('[data-power]');
    if (button) {
      usePower(button.dataset.power);
    }
  });

  if (overlayHomeButton) {
    overlayHomeButton.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      Sound.ensure();
      Sound.click();
      reloadHome();
    });
  }

  if (homeButton) {
    homeButton.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      Sound.ensure();
      Sound.click();
      reloadHome();
    });
  }

  soundButton.addEventListener('click', function () {
    Sound.ensure();
    Sound.toggleMute();
    updateSoundUi();
    if (!Sound.isMuted() && state.mode === 'title') {
      Sound.startMusic('title');
    }
  });

  pauseButton.addEventListener('click', function () {
    if (state.mode === 'match' && !state.paused) {
      pauseGame(false);
    }
  });

  function primeAudio() {
    if (audioPrimed) {
      return;
    }
    audioPrimed = true;
    Sound.ensure();
    if (state.mode === 'title') {
      Sound.startMusic('title');
    }
  }

  window.addEventListener('pointerdown', primeAudio, { once: true, capture: true });

  document.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    const tag = event.target && event.target.tagName ? event.target.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'm') {
      Sound.ensure();
      Sound.toggleMute();
      updateSoundUi();
      return;
    }
    if (state.mode === 'match' && (key === 'p' || key === 'escape')) {
      event.preventDefault();
      if (state.paused) {
        resumeGame();
      } else {
        pauseGame(false);
      }
      return;
    }
    if (state.mode !== 'match' || state.phase !== 'question' || state.paused) {
      return;
    }
    const map = { 1: 0, 2: 1, 3: 2, a: 0, b: 1, c: 2 };
    if (map[key] !== undefined) {
      event.preventDefault();
      chooseAnswer(map[key]);
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state.mode === 'match' && !state.paused) {
      pauseGame(true);
    }
  });

  window.addEventListener('resize', function () {
    resizeCanvas();
  });

  window.addEventListener('orientationchange', function () {
    window.setTimeout(resizeCanvas, 250);
  });

  function computeMatchLayout(bottomOverride) {
    if (state.mode === 'result' && state.frozenLayout) {
      return state.frozenLayout;
    }
    if (state.aimLayout && (state.phase === 'aim' || state.phase === 'resolve' || state.phase === 'done')) {
      return state.aimLayout;
    }
    const w = viewWidth;
    const h = viewHeight;
    const hudVisible = !hudEl.classList.contains('is-hidden');
    const hudRect = hudVisible ? hudEl.getBoundingClientRect() : null;
    const questionVisible = !questionEl.classList.contains('is-hidden');
    const questionRect = questionVisible ? questionEl.getBoundingClientRect() : null;
    const top = hudRect ? hudRect.bottom + 10 : h * 0.05;
    const bottomLimit =
      typeof bottomOverride === 'number'
        ? Math.max(top + 120, bottomOverride)
        : questionRect
          ? questionRect.top - 4
          : h * 0.94;
    const fieldHeight = Math.max(150, bottomLimit - top);
    const goalWidth = Math.min(w * 0.84, fieldHeight * 1.55, 860);
    const goalHeight = goalWidth * 0.42;
    const goalY = top + fieldHeight * 0.035;
    const goal = {
      x: (w - goalWidth) / 2,
      y: goalY,
      w: goalWidth,
      h: goalHeight
    };
    const goalBottom = goal.y + goal.h;
    const strikerFeetY = bottomLimit - 6;
    const strikerScale = clamp(fieldHeight / 300, 0.6, 1.35);
    const spotY = Math.max(
      goalBottom + 26,
      strikerFeetY - Math.max(30 * strikerScale, (strikerFeetY - goalBottom) * 0.18)
    );
    const spotX = w * 0.5;
    return {
      w: w,
      h: h,
      top: top,
      bottom: bottomLimit,
      goal: goal,
      goalBottom: goalBottom,
      spot: { x: spotX, y: spotY },
      striker: {
        x: clamp(w * 0.5 - (goalWidth * 0.2 + 14), w * 0.18, w * 0.82),
        y: strikerFeetY,
        scale: strikerScale
      },
      goalie: {
        x: goal.x + goal.w * 0.5,
        y: goal.y + goal.h * 0.96,
        scale: clamp(goalHeight / 165, 0.6, 1.6)
      },
      ballStartRadius: clamp(goalWidth * 0.036, 9, 23),
      ballEndRadius: clamp(goalWidth * 0.018, 5.5, 11),
      portrait: h > w * 1.2
    };
  }

  function computeTitleLayout() {
    const w = viewWidth;
    const h = viewHeight;
    const logoEl = overlayEl.querySelector('.logo');
    const dockEl = overlayEl.querySelector('.title-dock');
    const logoRect = logoEl ? logoEl.getBoundingClientRect() : null;
    const dockRect = dockEl ? dockEl.getBoundingClientRect() : null;
    let top = logoRect ? logoRect.bottom + 6 : h * 0.22;
    const bottom = dockRect ? dockRect.top - 8 : h * 0.68;
    const fieldHeight = Math.max(0, bottom - top);
    const goalWidth = Math.min(w * 0.66, fieldHeight * 1.7, 560);
    const goalHeight = goalWidth * 0.42;
    const goal = {
      x: (w - goalWidth) / 2,
      y: top + Math.max(0, (fieldHeight - goalHeight) * 0.37),
      w: goalWidth,
      h: goalHeight
    };
    const goalBottom = goal.y + goal.h;
    const ballRadius = clamp(goalWidth * 0.035, 8, 18);
    const strikerScale = clamp(fieldHeight / 280, 0.6, 1.25);
    return {
      w: w,
      h: h,
      top: top,
      bottom: bottom,
      goal: goal,
      goalBottom: goalBottom,
      spot: { x: w * 0.5, y: Math.min(bottom - 14, goalBottom + Math.max(24, (bottom - goalBottom) * 0.52)) },
      striker: { x: clamp(w * 0.5 - (goalWidth * 0.24 + 16), w * 0.18, w * 0.82), y: bottom - 4, scale: strikerScale },
      goalie: { x: goal.x + goal.w * 0.5, y: goal.y + goal.h * 0.96, scale: clamp(goalHeight / 165, 0.6, 1.5) },
      fieldHeight: fieldHeight,
      ballStartRadius: ballRadius,
      ballEndRadius: ballRadius * 0.45
    };
  }

  function ballPositionFor(elapsed, layout) {
    if (!state.outcome) {
      return { x: layout.spot.x, y: layout.spot.y, r: layout.ballStartRadius, rot: 0, alpha: 1 };
    }
    const outcome = state.outcome;
    const start = layout.spot;
    const target = {
      x: layout.goal.x + layout.goal.w * outcome.nx,
      y: layout.goal.y + layout.goal.h * outcome.ny
    };
    const p = clamp((elapsed - 0.18) / 0.68, 0, 1);
    if (p <= 0) {
      return { x: start.x, y: start.y, r: layout.ballStartRadius, rot: 0, alpha: 1 };
    }
    const eased = 1 - Math.pow(1 - p, 3);
    const control = {
      x: (start.x + target.x) / 2 + outcome.curve * layout.goal.w,
      y: Math.min(start.y, target.y) - layout.goal.h * 0.55
    };
    let x = (1 - eased) * (1 - eased) * start.x + 2 * (1 - eased) * eased * control.x + eased * eased * target.x;
    let y = (1 - eased) * (1 - eased) * start.y + 2 * (1 - eased) * eased * control.y + eased * eased * target.y;
    let r = lerp(layout.ballStartRadius, layout.ballEndRadius, eased);
    let alpha = 1;
    if (elapsed > IMPACT_SECONDS) {
      if (outcome.kind === 'save') {
        const drop = clamp((elapsed - IMPACT_SECONDS) / 0.42, 0, 1);
        const awayX = outcome.deflect > 0 ? layout.goal.x + layout.goal.w * 1.22 : layout.goal.x - layout.goal.w * 0.22;
        const awayY = layout.goal.y + layout.goal.h * (0.55 + drop * 0.35);
        x = lerp(x, awayX, drop);
        y = lerp(y, awayY, drop);
        r = lerp(r, layout.ballStartRadius * 0.7, drop);
      } else if (outcome.kind === 'goal') {
        const settle = clamp((elapsed - IMPACT_SECONDS) / 0.5, 0, 1);
        y += layout.goal.h * 0.12 * settle;
        r *= 1 - settle * 0.12;
      } else {
        const fade = clamp((elapsed - IMPACT_SECONDS) / 0.7, 0, 1);
        x += (outcome.nx < 0.5 ? -1 : 1) * layout.goal.w * 0.12 * fade;
        y += layout.goal.h * 0.5 * fade;
        alpha = 1 - fade;
      }
    }
    return { x: x, y: y, r: r, rot: eased * 20 + elapsed * 2, alpha: alpha };
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 1 - dt * 0.5;
      p.rotation += p.spin * dt;
    }
  }

  function poseForPlayer(isGoalie, now, _layout) {
    const outcome = state.outcome;
    if (state.phase !== 'resolve' && state.phase !== 'done') {
      return {
        kind: isGoalie ? 'ready' : 'idle',
        phase: isGoalie ? 0.4 : 1.2,
        t: 0
      };
    }
    const elapsed =
      state.phase === 'done'
        ? RESOLVE_SECONDS + 0.4
        : Math.max(0, (state.paused ? state.pausedAt : now) - state.resolveStart) / 1000;
    let kickerPose;
    let keeperPose;
    if (elapsed < 0.45) {
      kickerPose = { kind: 'kick', t: clamp(elapsed / 0.45, 0, 1) };
    } else if (elapsed < 1.2) {
      kickerPose = { kind: 'idle', phase: 1 };
    } else {
      const kickerWon = state.role === 'striker' ? outcome.success : !outcome.success;
      kickerPose = { kind: kickerWon ? 'celebrate' : 'slump' };
    }
    if (elapsed < 0.2) {
      keeperPose = { kind: 'ready' };
    } else if (elapsed < 1.2) {
      const diveT = clamp((elapsed - 0.2) / 0.72, 0, 1);
      if (outcome.keeperDive === 0) {
        keeperPose = outcome.keeperJump ? { kind: 'jump', t: diveT } : { kind: 'ready', phase: 0.4 };
      } else {
        keeperPose = { kind: 'dive', t: diveT, dir: outcome.keeperDive };
      }
    } else {
      const keeperWon = state.role === 'goalie' ? outcome.success : !outcome.success;
      keeperPose = keeperWon ? { kind: 'celebrate' } : { kind: 'dive', t: 1, dir: outcome.keeperDive || 1 };
    }
    return isGoalie ? keeperPose : kickerPose;
  }

  function drawStadiumScene(layout, now, titleMode) {
    Art.drawStadium(ctx, {
      width: layout.w,
      height: layout.h,
      horizon: layout.goalBottom,
      venue: state.venue,
      time: now / 1000,
      mood: titleMode
        ? 0.4
        : state.phase === 'resolve' && state.impactDone
          ? 1
          : clamp(0.5 + state.streak * 0.1, 0.5, 0.9),
      crowdColors: [state.character.kit, state.character.accent, '#f4f6f8'],
      seed: state.character.id
    });
    Art.drawPitchLines(ctx, layout.goal, layout.spot, layout.w, layout.h);
  }

  function drawGoalRipple(layout, now) {
    if (!state.ripple) {
      return null;
    }
    return {
      x: state.ripple.x,
      y: state.ripple.y,
      t: Math.max(0, (now - state.ripple.start) / 1000),
      strength: state.ripple.strength || 1
    };
  }

  function drawWall(layout, now) {
    const wall = state.wall;
    if (!wall || wall.broken) {
      return;
    }
    const characters = wall.characters.map(characterById);
    const scale = clamp(layout.goalie.scale * 0.72, 0.45, 1.2);
    const spacing = layout.goal.w * 0.17;
    const centre = layout.goal.x + layout.goal.w / 2;
    const feet = layout.goalBottom + layout.goal.h * 0.06;
    characters.forEach(function (character, index) {
      Art.drawPlayer(
        ctx,
        character,
        centre + (index - 1) * spacing,
        feet,
        scale,
        { kind: 'idle', phase: index * 1.3 },
        {
          time: now / 1000,
          view: 'back',
          goalie: false,
          expression: 'calm'
        }
      );
    });
  }

  function drawMatch(now) {
    const layout = computeMatchLayout();
    const outcome = state.outcome;
    const player = playerCharacter();
    const goalieChar = state.role === 'goalie' ? player : activeOpponent(state.character);
    const strikerChar = state.role === 'striker' ? player : activeOpponent(state.character);
    const goaliePose = poseForPlayer(true, now, layout);
    const strikerPose = poseForPlayer(false, now, layout);
    const goalieWon = outcome ? (state.role === 'goalie' ? outcome.success : !outcome.success) : false;
    const strikerWon = outcome ? (state.role === 'striker' ? outcome.success : !outcome.success) : false;

    drawStadiumScene(layout, now, false);
    Art.drawGoal(ctx, layout.goal, { time: now / 1000, ripple: drawGoalRipple(layout, now) });

    Art.drawPlayer(ctx, goalieChar, layout.goalie.x, layout.goalie.y, layout.goalie.scale, goaliePose, {
      time: now / 1000,
      view: 'front',
      goalie: true,
      expression: goalieWon ? 'happy' : outcome && state.impactDone ? 'sad' : 'calm'
    });

    drawWall(layout, now);

    const elapsed =
      state.phase === 'resolve' || state.phase === 'done'
        ? state.phase === 'done'
          ? RESOLVE_SECONDS
          : Math.max(0, (state.paused ? state.pausedAt : now) - state.resolveStart) / 1000
        : 0;
    const ball = ballPositionFor(elapsed, layout);
    if (elapsed > 0.18 && elapsed < IMPACT_SECONDS + 0.5 && ball.alpha > 0.1) {
      for (let i = 1; i <= 3; i += 1) {
        const ghost = ballPositionFor(elapsed - i * 0.035, layout);
        Art.drawBall(ctx, ghost.x, ghost.y, ghost.r * (1 - i * 0.08), ghost.rot, { alpha: 0.13 * (1 - i * 0.2) });
      }
    }
    if (ball.alpha > 0.02) {
      Art.drawShadow(
        ctx,
        layout.spot.x,
        layout.spot.y + layout.ballStartRadius * 0.6,
        layout.ballStartRadius * 1.4,
        0.25
      );
      Art.drawBall(ctx, ball.x, ball.y, ball.r, ball.rot, { alpha: ball.alpha });
    }

    Art.drawPlayer(ctx, strikerChar, layout.striker.x, layout.striker.y, layout.striker.scale, strikerPose, {
      time: now / 1000,
      view: 'back',
      goalie: false,
      expression: strikerWon ? 'happy' : outcome && state.impactDone ? 'sad' : 'calm'
    });

    Art.drawConfetti(ctx, state.particles);
  }

  function drawTitle(now) {
    const layout = computeTitleLayout();
    drawStadiumScene(layout, now, true);
    if (layout.fieldHeight < 180) {
      return;
    }
    if (layout.fieldHeight < 250) {
      const ballRadius = clamp(layout.fieldHeight * 0.18, 14, 30);
      const ballY = layout.bottom - ballRadius * 0.7;
      const halo = ctx.createRadialGradient(viewWidth * 0.5, ballY, 4, viewWidth * 0.5, ballY, ballRadius * 3);
      halo.addColorStop(0, 'rgba(247, 211, 74, 0.18)');
      halo.addColorStop(1, 'rgba(247, 211, 74, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(viewWidth * 0.5, ballY, ballRadius * 3, 0, Math.PI * 2);
      ctx.fill();
      Art.drawShadow(ctx, viewWidth * 0.5, ballY + ballRadius * 1.2, ballRadius * 1.6, 0.3);
      Art.drawBall(ctx, viewWidth * 0.5, ballY, ballRadius, now / 700, {});
      return;
    }
    const titlePlayer = playerCharacter();
    const goalieChar = state.role === 'goalie' ? titlePlayer : activeOpponent(state.character);
    Art.drawGoal(ctx, layout.goal, { time: now / 1000, ripple: null });
    Art.drawPlayer(
      ctx,
      goalieChar,
      layout.goalie.x,
      layout.goalie.y,
      layout.goalie.scale,
      { kind: 'ready', phase: 0.4 },
      {
        time: now / 1000,
        view: 'front',
        goalie: true,
        expression: 'calm'
      }
    );

    if (state.role === 'striker' && layout.fieldHeight > 260) {
      Art.drawPlayer(
        ctx,
        titlePlayer,
        layout.striker.x,
        layout.striker.y,
        layout.striker.scale,
        { kind: 'idle', phase: 1.4 },
        {
          time: now / 1000,
          view: 'back',
          goalie: false,
          expression: 'calm'
        }
      );
    }
    Art.drawBall(ctx, layout.spot.x, layout.spot.y, layout.ballStartRadius, now / 500, {});
  }

  function drawBoot(now) {
    const layout = computeTitleLayout();
    drawStadiumScene(layout, now, true);
  }

  function render(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewWidth, viewHeight);
    const shakeAmount = reduceMotion ? 0 : state.shake;
    if (shakeAmount > 0.01) {
      const sx = Math.sin(now * 0.06) * shakeAmount * 5;
      const sy = Math.cos(now * 0.07) * shakeAmount * 4;
      ctx.save();
      ctx.translate(sx, sy);
    } else {
      ctx.save();
    }
    if (state.mode === 'title') {
      drawTitle(now);
    } else if (state.mode === 'match' || state.mode === 'result') {
      drawMatch(now);
    } else {
      drawBoot(now);
    }
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (!state.paused) {
      if (state.mode === 'match') {
        if (state.phase === 'question') {
          updateTimerUi(now);
          if (now - state.roundStart >= state.roundLimit) {
            handleTimeout();
          }
        } else if (state.phase === 'aim') {
          updateAimUi(now);
          updateTimerUi(now);
          if (now - state.aimStart >= state.aimLimit) {
            resolveAim(defaultAimZoneId());
          }
        } else if (state.phase === 'resolve') {
          const elapsed = (now - state.resolveStart) / 1000;
          if (!state.kickSoundPlayed && elapsed > 0.14) {
            state.kickSoundPlayed = true;
            Sound.kick();
          }
          if (!state.impactDone && elapsed > IMPACT_SECONDS) {
            state.impactDone = true;
            onImpact(computeMatchLayout());
          }
          if (elapsed > RESOLVE_SECONDS) {
            finishRound();
          }
        }
      }
      if (state.bannerUntil && now > state.bannerUntil) {
        hideBanner();
      }
      state.shake = Math.max(0, state.shake - dt * 2.4);
      updateParticles(dt);
    }
    render(now);
    window.requestAnimationFrame(loop);
  }

  function boot() {
    resizeCanvas();
    updateSoundUi();
    showTitle();
    window.requestAnimationFrame(function (now) {
      lastFrame = now;
      window.requestAnimationFrame(loop);
    });
    window.setTimeout(flushQueuedScores, 1400);
  }

  function testSnapshot() {
    return {
      mode: state.mode,
      phase: state.phase,
      screen: overlayEl.dataset.screen || '',
      playRole: state.playRole,
      role: state.role,
      questionMode: state.questionMode,
      venueId: state.venueId,
      character: state.character ? state.character.id : '',
      playerName: state.playerName,
      roundIndex: state.roundIndex,
      correct: state.correct,
      streak: state.streak,
      bestStreakRun: state.bestStreakRun,
      totalMs: Math.round(state.totalMs),
      matchCoins: state.matchCoins,
      coins: profile.coins,
      trophies: profile.trophies,
      dailyStreak: profile.dailyStreak,
      achievements: profile.achievements.slice(),
      profileLevel: profileLevel(),
      squad: profile.squad ? { striker: profile.squad.striker, goalie: profile.squad.goalie } : null,
      cup: state.cup ? Object.assign({}, state.cup) : null,
      daily: state.daily ? Object.assign({}, state.daily) : null,
      duel: state.duel
        ? {
            active: state.duel.active,
            turn: state.duel.turn,
            complete: state.duel.complete,
            names: state.duel.names.slice(),
            heroes: state.duel.heroes.slice(),
            results: state.duel.results.map(function (result) {
              return Object.assign({}, result);
            })
          }
        : null,
      rivalId: state.rivalId,
      rivalResult: state.rivalResult ? Object.assign({}, state.rivalResult) : null,
      trickMode: state.trickMode,
      trickShots: state.trickShots,
      trickHits: state.trickHits,
      trickBest: profile.trickBest,
      questionVisible: !questionEl.classList.contains('is-hidden'),
      aimVisible: !aimEl.classList.contains('is-hidden'),
      overlayVisible: !overlayEl.classList.contains('is-hidden'),
      overlayHomeVisible: Boolean(overlayHomeButton && !overlayHomeButton.classList.contains('is-hidden')),
      hudVisible: !hudEl.classList.contains('is-hidden'),
      shareCardLength: state.shareCardData.length
    };
  }

  function debugSetProfile(patch) {
    const data = patch || {};
    [
      'coins',
      'trophies',
      'bestStreak',
      'cupWins',
      'dailyStreak',
      'lastDailyDate',
      'trickBest',
      'duelWins',
      'weeklyBonusWeek'
    ].forEach(function (key) {
      if (data[key] !== undefined) {
        profile[key] = data[key];
      }
    });
    if (data.stats) {
      Object.assign(profile.stats, data.stats);
    }
    if (Array.isArray(data.achievements)) {
      profile.achievements = data.achievements.slice();
    }
    if (data.heroXp) {
      Object.assign(profile.heroXp, data.heroXp);
    }
    if (data.squad) {
      profile.squad = { striker: data.squad.striker, goalie: data.squad.goalie };
    }
    if (Array.isArray(data.rivalsBeaten)) {
      profile.rivalsBeaten = data.rivalsBeaten.slice();
    }
    if (Array.isArray(data.dailyHistory)) {
      profile.dailyHistory = data.dailyHistory.slice();
    }
    saveProfile();
    return testSnapshot();
  }

  function debugAnswer(correct) {
    if (state.mode !== 'match' || state.phase !== 'question' || !state.round) {
      return false;
    }
    const index =
      correct === false ? (state.round.correctIndex + 1) % state.round.choices.length : state.round.correctIndex;
    chooseAnswer(index);
    return true;
  }

  function debugResolveAim(zoneId) {
    if (state.mode !== 'match' || state.phase !== 'aim') {
      return false;
    }
    const zone = AIM_ZONE_BY_ID[zoneId]
      ? zoneId
      : state.trickTarget || state.scoutZone || state.bonusTarget || 'center-high';
    resolveAim(zone);
    return true;
  }

  function debugOpenScreen(name) {
    const screens = {
      title: showTitle,
      arcade: showArcade,
      daily: showDailyPanel,
      achievements: showAchievements,
      style: showStyle,
      rivals: showRivals,
      league: showLeague,
      squad: showSquadBuilder,
      gear: showGearShop,
      howto: showHowTo,
      creator: showCreator,
      leaderboard: function () {
        showLeaderboard('all');
      },
      'duel-setup': showDuelSetup
    };
    const screen = screens[name];
    if (!screen) {
      return false;
    }
    screen();
    return true;
  }

  function debugShowResult(correct) {
    const score = Math.max(0, Math.min(5, Number.isFinite(correct) ? correct : 5));
    if (state.mode !== 'match') {
      startMatch();
    }
    if (state.mode !== 'match') {
      return false;
    }
    const spelling = Math.min(score, 3);
    state.correct = score;
    state.spellingCorrect = spelling;
    state.spellingTotal = 3;
    state.mathCorrect = score - spelling;
    state.mathTotal = 2;
    state.roundResults = state.rounds.slice(0, 5).map(function (round, index) {
      return { correct: index < score, type: round.type, elapsed: 1500 };
    });
    while (state.roundResults.length < 5) {
      state.roundResults.push({ correct: false, type: 'spelling', elapsed: 1500 });
    }
    state.roundIndex = 4;
    state.totalMs = 9000;
    state.bestStreakRun = score;
    state.matchCoins = score * 10;
    state.streak = score;
    bumpStat(state.role === 'striker' ? 'goals' : 'saves', score);
    state.outcome = buildOutcome(score >= 3, 'answer', 'center-high');
    finishMatch();
    return true;
  }

  function debugShowTrickResult(hits) {
    const score = Math.max(0, Math.min(5, Number.isFinite(hits) ? hits : 5));
    if (!state.trickMode) {
      startTrickShots();
    }
    state.trickShots = 5;
    state.trickHits = score;
    state.correct = score;
    state.matchCoins = score * 10;
    state.roundResults = Array.from({ length: 5 }, function (_, index) {
      return { correct: index < score, type: 'trick', elapsed: 0 };
    });
    state.outcome = buildOutcome(score === 5, 'answer', state.trickTarget || 'center-high');
    finishTrickShots();
    return true;
  }

  function debugShowDuelHandoff(names) {
    state.duel = {
      active: true,
      turn: 1,
      names: names || ['Player 1', 'Player 2'],
      heroes: [squadCharacter('striker').id, opponentFor(squadCharacter('striker')).id],
      role: 'striker',
      results: [
        {
          name: (names || ['Player 1'])[0],
          hero: squadCharacter('striker').id,
          correct: 4,
          totalMs: 7000,
          bestStreak: 4
        }
      ],
      complete: false
    };
    showDuelHandoff(state.duel.results[0]);
    return true;
  }

  function debugShowDuelFinal(names, correctA, correctB) {
    const labels = names || ['Player 1', 'Player 2'];
    state.duel = {
      active: true,
      turn: 1,
      names: labels,
      heroes: [squadCharacter('striker').id, opponentFor(squadCharacter('striker')).id],
      role: 'striker',
      results: [
        {
          name: labels[0],
          hero: squadCharacter('striker').id,
          correct: correctA === undefined ? 4 : correctA,
          totalMs: 7000,
          bestStreak: 4
        },
        {
          name: labels[1],
          hero: opponentFor(squadCharacter('striker')).id,
          correct: correctB === undefined ? 3 : correctB,
          totalMs: 8000,
          bestStreak: 3
        }
      ],
      complete: true
    };
    showDuelFinal();
    return true;
  }

  function debugGetRound() {
    if (!state.round) {
      return null;
    }
    return {
      type: state.round.type,
      prompt: state.round.prompt,
      choices: state.round.choices.slice(),
      answer: state.round.answer,
      correctIndex: state.round.correctIndex
    };
  }

  if (new URLSearchParams(window.location.search).has('debug')) {
    window.__penaltyHeroes = {
      state: state,
      profile: profile,
      data: Data,
      questions: Questions,
      snapshot: testSnapshot,
      answer: debugAnswer,
      answerCorrect: function () {
        return debugAnswer(true);
      },
      answerWrong: function () {
        return debugAnswer(false);
      },
      resolveAim: debugResolveAim,
      getRound: debugGetRound,
      openScreen: debugOpenScreen,
      showResult: debugShowResult,
      showTrickResult: debugShowTrickResult,
      showDuelHandoff: debugShowDuelHandoff,
      showDuelFinal: debugShowDuelFinal,
      setProfile: debugSetProfile,
      saveProfile: saveProfile,
      showTitle: showTitle,
      showArcade: showArcade,
      showDailyPanel: showDailyPanel,
      showAchievements: showAchievements,
      showStyle: showStyle,
      showRivals: showRivals,
      showSquadBuilder: showSquadBuilder,
      showLeague: showLeague,
      showGearShop: showGearShop,
      showHowTo: showHowTo,
      showCreator: showCreator,
      showLeaderboard: showLeaderboard,
      showDuelSetup: showDuelSetup,
      showDuelHandoffNow: showDuelHandoff,
      showDuelFinalNow: showDuelFinal,
      startMatch: startMatch,
      startCup: startCup,
      startDaily: startDaily,
      startTrickShots: startTrickShots,
      startRival: startRival,
      startDuel: startDuel,
      finishMatch: finishMatch,
      finishTrickShots: finishTrickShots,
      buildShareCard: buildShareCard,
      shareResult: shareResult,
      downloadShareCard: downloadShareCard,
      reloadHome: reloadHome,
      todayKey: todayKey,
      currentWeekKey: currentWeekKey,
      profileLevel: profileLevel,
      characterById: characterById,
      allCharacters: allCharacters,
      applyState: function (patch) {
        Object.assign(state, patch || {});
        updateHud();
        return testSnapshot();
      }
    };
  }

  boot();
})();
