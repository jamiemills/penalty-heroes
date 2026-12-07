(function () {
  'use strict';

  const MUTE_KEY = 'penalty-heroes-muted';
  const VOLUME_KEY = 'penalty-heroes-volume';

  let context = null;
  let master = null;
  let compressor = null;
  let sfxBus = null;
  let musicBus = null;
  let ambientBus = null;
  let noiseBuffer = null;
  let muted = false;
  let volume = 0.8;
  let intensity = 0;
  let musicTimer = null;
  let nextStepTime = 0;
  let step = 0;
  let musicOn = false;
  let ambientOn = false;
  let ambientSource = null;
  let ambientGain = null;
  let ambientLfo = null;

  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
    const stored = Number(window.localStorage.getItem(VOLUME_KEY));
    if (Number.isFinite(stored) && stored > 0) {
      volume = Math.max(0, Math.min(1, stored / 100));
    }
  } catch (error) {
    muted = false;
  }

  function midiToFrequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensureContext() {
    if (navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (error) {}
    }
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        return null;
      }
      context = new AudioCtor();
      compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 10;
      compressor.ratio.value = 10;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.24;

      master = context.createGain();
      master.gain.value = muted ? 0.0001 : Math.max(0.0001, volume);
      compressor.connect(master);
      master.connect(context.destination);

      sfxBus = context.createGain();
      sfxBus.gain.value = 0.85;
      sfxBus.connect(compressor);

      musicBus = context.createGain();
      musicBus.gain.value = 0.2;
      musicBus.connect(compressor);

      ambientBus = context.createGain();
      ambientBus.gain.value = 0.16;
      ambientBus.connect(compressor);

      const sampleCount = Math.floor(context.sampleRate * 2.5);
      noiseBuffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const channel = noiseBuffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < sampleCount; i += 1) {
        const white = Math.random() * 2 - 1;
        last = last * 0.86 + white * 0.14;
        channel[i] = last * 1.8;
      }

      const unlock = context.createBufferSource();
      unlock.buffer = context.createBuffer(1, 1, context.sampleRate);
      unlock.connect(context.destination);
      unlock.start(0);
    }
    if (context.state !== 'running') {
      context.resume().catch(function () {});
    }
    return context;
  }

  function scheduleTone(bus, frequency, when, duration, type, level, endFrequency) {
    if (!context || !bus) {
      return;
    }
    const osc = context.createOscillator();
    const envelope = context.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(24, frequency), when);
    if (endFrequency) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFrequency), when + duration);
    }
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), when + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(envelope);
    envelope.connect(bus);
    osc.start(when);
    osc.stop(when + duration + 0.08);
  }

  function scheduleNoise(bus, when, duration, level, filterType, frequency, q, endFrequency) {
    if (!context || !bus || !noiseBuffer) {
      return;
    }
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = filterType || 'lowpass';
    filter.frequency.setValueAtTime(frequency || 1200, when);
    if (endFrequency) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFrequency), when + duration);
    }
    filter.Q.value = q || 0.7;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), when + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(bus);
    source.start(when);
    source.stop(when + duration + 0.05);
  }

  function tone(frequency, endFrequency, duration, type, level, delay) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    scheduleTone(sfxBus, frequency, ctx.currentTime + (delay || 0), duration, type, level, endFrequency);
  }

  function noise(duration, level, filterType, frequency, q, delay, endFrequency) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    scheduleNoise(sfxBus, ctx.currentTime + (delay || 0), duration, level, filterType, frequency, q, endFrequency);
  }

  function click() {
    tone(720, 540, 0.055, 'triangle', 0.06);
    noise(0.035, 0.02, 'highpass', 2400, 0.7);
  }

  function tick() {
    tone(1350, 1180, 0.05, 'square', 0.028);
  }

  function whistle(long) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    const when = ctx.currentTime;
    const duration = long ? 0.72 : 0.34;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const trill = ctx.createOscillator();
    const trillGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2380, when);
    osc.frequency.linearRampToValueAtTime(2650, when + 0.05);
    trill.type = 'sine';
    trill.frequency.value = 28;
    trillGain.gain.value = 80;
    trill.connect(trillGain);
    trillGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.12, when + 0.02);
    gain.gain.setValueAtTime(0.12, when + duration - 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(when);
    trill.start(when);
    osc.stop(when + duration + 0.05);
    trill.stop(when + duration + 0.05);
  }

  function kick() {
    tone(150, 52, 0.18, 'sine', 0.24);
    noise(0.09, 0.11, 'lowpass', 1500, 0.8, 0, 480);
    tone(360, 180, 0.07, 'triangle', 0.05);
  }

  function dive() {
    noise(0.34, 0.06, 'bandpass', 700, 0.9, 0, 2400);
    tone(220, 520, 0.24, 'sine', 0.03);
  }

  function net() {
    noise(0.3, 0.09, 'bandpass', 1900, 0.8, 0, 520);
    tone(120, 70, 0.2, 'sine', 0.08);
  }

  function catchBall() {
    tone(240, 90, 0.16, 'sine', 0.18);
    noise(0.16, 0.12, 'bandpass', 1200, 0.6, 0, 300);
    tone(680, 420, 0.08, 'triangle', 0.05, 0.02);
  }

  function correct() {
    [523.25, 659.25, 783.99].forEach(function (frequency, index) {
      tone(frequency, frequency * 1.02, 0.22, 'triangle', 0.09, index * 0.07);
    });
  }

  function wrong() {
    tone(196, 130, 0.32, 'sawtooth', 0.06);
    tone(155, 110, 0.34, 'square', 0.03, 0.02);
    noise(0.22, 0.05, 'lowpass', 700, 0.8);
  }

  function timeout() {
    whistle(true);
    tone(180, 90, 0.5, 'sawtooth', 0.05, 0.08);
  }

  function crowdCheer(strength) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    const amount = strength || 1;
    const when = ctx.currentTime;
    for (let i = 0; i < 4; i += 1) {
      scheduleNoise(ambientBus, when + i * 0.13, 0.9 + i * 0.18, 0.11 * amount, 'bandpass', 900 + i * 420, 0.6, 300);
    }
    scheduleNoise(ambientBus, when, 1.5, 0.08 * amount, 'highpass', 1800, 0.5);
  }

  function crowdSigh() {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }
    const when = ctx.currentTime;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, when);
    filter.frequency.exponentialRampToValueAtTime(380, when + 1.2);
    filter.Q.value = 0.9;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.12, when + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.25);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ambientBus);
    source.start(when);
    source.stop(when + 1.35);
  }

  function goal() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (frequency, index) {
      tone(frequency, frequency, 0.35, 'triangle', 0.1, index * 0.1);
    });
    crowdCheer(1.25);
    noise(0.2, 0.08, 'bandpass', 1500, 0.8, 0, 600);
  }

  function save() {
    catchBall();
    crowdCheer(0.7);
  }

  function miss() {
    tone(320, 130, 0.6, 'sine', 0.08);
    crowdSigh();
  }

  function fanfare() {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (frequency, index) {
      tone(frequency, frequency, 0.5, 'triangle', 0.1, index * 0.14);
    });
    crowdCheer(1.6);
    window.setTimeout(function () {
      whistle(false);
    }, 400);
  }

  function defeat() {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach(function (frequency, index) {
      tone(frequency, frequency * 0.98, 0.45, 'sine', 0.08, index * 0.18);
    });
    crowdSigh();
  }

  function chant(stadiumId) {
    const ctx = ensureContext();
    if (!ctx || !ambientBus) {
      return;
    }
    const patterns = {
      wembley: { notes: [0, 4, 7, 4], claps: 4, tempo: 0.26 },
      maracana: { notes: [0, 2, 4, 7, 4, 2], claps: 6, tempo: 0.21 },
      azteca: { notes: [0, 3, 5, 7, 5, 3], claps: 3, tempo: 0.3 },
      riverside: { notes: [0, 2, 3, 5], claps: 3, tempo: 0.34 }
    };
    const pattern = patterns[stadiumId] || patterns.wembley;
    const when = ctx.currentTime + 0.08;
    pattern.notes.forEach(function (note, index) {
      scheduleTone(
        ambientBus,
        midiToFrequency(50 + note),
        when + index * pattern.tempo,
        pattern.tempo * 0.8,
        'triangle',
        0.045
      );
    });
    for (let i = 0; i < pattern.claps; i += 1) {
      scheduleNoise(ambientBus, when + i * pattern.tempo, 0.1, 0.035, 'bandpass', 1600, 0.8, 800);
    }
  }

  function startAmbient() {
    const ctx = ensureContext();
    if (!ctx || !noiseBuffer || ambientOn) {
      return;
    }
    ambientSource = context.createBufferSource();
    ambientSource.buffer = noiseBuffer;
    ambientSource.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 780;
    filter.Q.value = 0.4;
    ambientGain = context.createGain();
    ambientGain.gain.value = intensity > 0 ? 0.05 : 0.03;
    ambientLfo = context.createOscillator();
    const lfoGain = context.createGain();
    ambientLfo.frequency.value = 0.17;
    lfoGain.gain.value = 0.015;
    ambientLfo.connect(lfoGain);
    lfoGain.connect(ambientGain.gain);
    ambientSource.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(ambientBus);
    ambientSource.start(0);
    ambientLfo.start(0);
    ambientOn = true;
  }

  function stopAmbient() {
    if (ambientSource) {
      try {
        ambientSource.stop();
      } catch (error) {}
      ambientSource.disconnect();
      ambientSource = null;
    }
    if (ambientLfo) {
      try {
        ambientLfo.stop();
      } catch (error) {}
      ambientLfo.disconnect();
      ambientLfo = null;
    }
    if (ambientGain) {
      ambientGain.disconnect();
      ambientGain = null;
    }
    ambientOn = false;
  }

  const MELODY = [
    0,
    null,
    4,
    null,
    2,
    null,
    4,
    5,
    null,
    4,
    null,
    2,
    0,
    null,
    2,
    null,
    4,
    null,
    5,
    null,
    7,
    null,
    5,
    4,
    null,
    2,
    null,
    4,
    2,
    null,
    0,
    null
  ];
  const BASS = [0, null, 0, null, 5, null, 5, null, 3, null, 3, null, 4, null, 4, null];
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];

  function playStep(when, stepDuration) {
    const base = 55;
    const bassIndex = BASS[step % BASS.length];
    if (bassIndex !== null) {
      scheduleTone(musicBus, midiToFrequency(base + SCALE[bassIndex]), when, stepDuration * 2.1, 'triangle', 0.1);
    }
    const melodyIndex = MELODY[step % MELODY.length];
    if (melodyIndex !== null) {
      scheduleTone(
        musicBus,
        midiToFrequency(base + 24 + SCALE[melodyIndex]),
        when,
        stepDuration * 1.4,
        'sine',
        intensity > 0 ? 0.05 : 0.032
      );
    }
    if (step % 8 === 0) {
      scheduleTone(musicBus, 130, when, 0.16, 'sine', 0.15, 45);
      scheduleNoise(musicBus, when, 0.08, 0.05, 'lowpass', 1200, 0.7, 300);
    }
    if (step % 8 === 4) {
      scheduleNoise(musicBus, when, 0.12, 0.055, 'bandpass', 1800, 0.8, 900);
    }
    if (step % 2 === 1 && intensity > 0) {
      scheduleNoise(musicBus, when, 0.04, 0.018, 'highpass', 6000, 0.6);
    }
    step += 1;
  }

  function scheduleMusic() {
    if (!context || !musicOn) {
      return;
    }
    const stepDuration = 60 / 112 / 2;
    while (nextStepTime < context.currentTime + 0.18) {
      playStep(nextStepTime, stepDuration);
      nextStepTime += stepDuration;
    }
  }

  function startMusic(mode) {
    ensureContext();
    startAmbient();
    intensity = mode === 'match' ? 1 : 0;
    if (musicBus && context) {
      musicBus.gain.setTargetAtTime(intensity ? 0.24 : 0.15, context.currentTime, 0.4);
    }
    if (ambientGain && context) {
      ambientGain.gain.setTargetAtTime(intensity ? 0.055 : 0.032, context.currentTime, 0.5);
    }
    if (musicOn) {
      return;
    }
    musicOn = true;
    step = 0;
    nextStepTime = context.currentTime + 0.05;
    musicTimer = window.setInterval(scheduleMusic, 30);
    scheduleMusic();
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    stopAmbient();
  }

  function setIntensity(value) {
    intensity = Math.max(0, Math.min(1, Number(value) || 0));
    if (context && musicBus) {
      musicBus.gain.setTargetAtTime(intensity ? 0.24 : 0.15, context.currentTime, 0.4);
    }
    if (context && ambientGain) {
      ambientGain.gain.setTargetAtTime(intensity ? 0.055 : 0.032, context.currentTime, 0.4);
    }
  }

  function toggleMute() {
    muted = !muted;
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch (error) {}
    const ctx = ensureContext();
    if (ctx && master) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, volume), ctx.currentTime, 0.04);
    }
    if (!muted) {
      click();
    }
    return muted;
  }

  function setMuted(value) {
    const next = Boolean(value);
    if (next !== muted) {
      toggleMute();
    }
  }

  function isMuted() {
    return muted;
  }

  function setVolume(value) {
    const numeric = Number(value);
    volume = Math.max(0, Math.min(1, Number.isFinite(numeric) ? numeric / 100 : 0.8));
    try {
      window.localStorage.setItem(VOLUME_KEY, String(Math.round(volume * 100)));
    } catch (error) {}
    if (context && master) {
      master.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, volume), context.currentTime, 0.04);
    }
  }

  function getVolume() {
    return Math.round(volume * 100);
  }

  function isUnlocked() {
    return Boolean(context && context.state === 'running');
  }

  window.PenaltyAudio = {
    ensure: ensureContext,
    unlock: ensureContext,
    click: click,
    tick: tick,
    whistle: whistle,
    kick: kick,
    dive: dive,
    net: net,
    catchBall: catchBall,
    correct: correct,
    wrong: wrong,
    timeout: timeout,
    goal: goal,
    save: save,
    miss: miss,
    fanfare: fanfare,
    defeat: defeat,
    crowdCheer: crowdCheer,
    crowdSigh: crowdSigh,
    chant: chant,
    startMusic: startMusic,
    stopMusic: stopMusic,
    setIntensity: setIntensity,
    toggleMute: toggleMute,
    setMuted: setMuted,
    isMuted: isMuted,
    setVolume: setVolume,
    getVolume: getVolume,
    isUnlocked: isUnlocked
  };
})();
