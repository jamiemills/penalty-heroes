(function () {
  'use strict';

  const CHARACTERS = [
    {
      id: 'ronaldo',
      name: 'Ronaldo',
      shortName: 'Ronaldo',
      country: 'Portugal',
      code: 'POR',
      number: 7,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Rocket Strike',
      tagline: 'Power, precision and a famous number seven.',
      skin: '#c98a5b',
      skinShade: '#a66f46',
      hair: '#241811',
      hairStyle: 'slick',
      kit: '#b3122e',
      kitAlt: '#0e6b3a',
      accent: '#f7d34a',
      shorts: '#0e6b3a',
      socks: '#b3122e',
      boots: '#f4f5f7',
      gloves: '#f7d34a'
    },
    {
      id: 'messi',
      name: 'Messi',
      shortName: 'Messi',
      country: 'Argentina',
      code: 'ARG',
      number: 10,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Magic Left Foot',
      tagline: 'Tiny touches, giant moments, number ten.',
      skin: '#d9a06c',
      skinShade: '#b98150',
      hair: '#3a2417',
      hairStyle: 'side',
      kit: '#74b9e8',
      kitAlt: '#f4f6f8',
      accent: '#f7d34a',
      shorts: '#f4f6f8',
      socks: '#74b9e8',
      boots: '#f7d34a',
      gloves: '#f4f6f8'
    },
    {
      id: 'alisson',
      name: 'Alisson',
      shortName: 'Alisson',
      country: 'Brazil',
      code: 'BRA',
      number: 1,
      role: 'goalie',
      roleLabel: 'Goalkeeper',
      trait: 'Safe Hands',
      tagline: 'Calm under pressure, quick off the line.',
      skin: '#c98a5b',
      skinShade: '#a66f46',
      hair: '#4a2c1a',
      hairStyle: 'short',
      kit: '#f2c94c',
      kitAlt: '#2f6b3f',
      accent: '#0f9d58',
      shorts: '#222a33',
      socks: '#f2c94c',
      boots: '#f4f5f7',
      gloves: '#f4f5f7'
    },
    {
      id: 'kane',
      name: 'Kane',
      shortName: 'Kane',
      country: 'England',
      code: 'ENG',
      number: 9,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Captain Cool',
      tagline: 'A cool head from twelve yards out.',
      skin: '#e3b58e',
      skinShade: '#c2936b',
      hair: '#6b4a2f',
      hairStyle: 'short',
      kit: '#f4f6f8',
      kitAlt: '#1b2a5b',
      accent: '#c8102e',
      shorts: '#1b2a5b',
      socks: '#f4f6f8',
      boots: '#c8102e',
      gloves: '#f4f6f8'
    },
    {
      id: 'salah',
      name: 'Salah',
      shortName: 'Salah',
      country: 'Egypt',
      code: 'EGY',
      number: 11,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Egyptian King',
      tagline: 'Fast feet and a finish to match.',
      skin: '#b97a4f',
      skinShade: '#965d39',
      hair: '#241711',
      hairStyle: 'curl',
      kit: '#c8102e',
      kitAlt: '#f4f6f8',
      accent: '#f7d34a',
      shorts: '#c8102e',
      socks: '#f4f6f8',
      boots: '#f7d34a',
      gloves: '#f4f6f8'
    },
    {
      id: 'mbappe',
      name: 'Mbappé',
      shortName: 'Mbappé',
      country: 'France',
      code: 'FRA',
      number: 10,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Lightning Run',
      tagline: 'Blink and the ball is already in the net.',
      skin: '#8d5a3b',
      skinShade: '#71452c',
      hair: '#1a1210',
      hairStyle: 'buzz',
      kit: '#1b3f9e',
      kitAlt: '#f4f6f8',
      accent: '#e63946',
      shorts: '#1b3f9e',
      socks: '#e63946',
      boots: '#f4f5f7',
      gloves: '#f4f6f8'
    },
    {
      id: 'haaland',
      name: 'Haaland',
      shortName: 'Haaland',
      country: 'Norway',
      code: 'NOR',
      number: 9,
      role: 'striker',
      roleLabel: 'Forward',
      trait: 'Goal Machine',
      tagline: 'When the ball drops, the net ripples.',
      skin: '#e8c39e',
      skinShade: '#c9a27a',
      hair: '#e7c86a',
      hairStyle: 'bun',
      kit: '#1a2a44',
      kitAlt: '#f4f6f8',
      accent: '#ff8a3d',
      shorts: '#1a2a44',
      socks: '#f4f6f8',
      boots: '#ff8a3d',
      gloves: '#f4f6f8'
    },
    {
      id: 'bellingham',
      name: 'Bellingham',
      shortName: 'Bellingham',
      country: 'England',
      code: 'ENG',
      number: 10,
      role: 'striker',
      roleLabel: 'Midfielder',
      trait: 'Box to Box',
      tagline: 'Big engine, big moments, no fear.',
      skin: '#8d5a3b',
      skinShade: '#71452c',
      hair: '#1a1210',
      hairStyle: 'curltop',
      kit: '#f4f6f8',
      kitAlt: '#1b2a5b',
      accent: '#c8102e',
      shorts: '#1b2a5b',
      socks: '#f4f6f8',
      boots: '#f7d34a',
      gloves: '#f4f6f8'
    },
    {
      id: 'courtois',
      name: 'Courtois',
      shortName: 'Courtois',
      country: 'Belgium',
      code: 'BEL',
      number: 1,
      role: 'goalie',
      roleLabel: 'Goalkeeper',
      trait: 'The Wall',
      tagline: 'Long arms and a very short temper for strikers.',
      skin: '#e3b58e',
      skinShade: '#c2936b',
      hair: '#6b4a2f',
      hairStyle: 'side',
      kit: '#57c7a3',
      kitAlt: '#1b2a5b',
      accent: '#f7d34a',
      shorts: '#1b2a5b',
      socks: '#57c7a3',
      boots: '#f4f5f7',
      gloves: '#f4f5f7'
    },
    {
      id: 'martinez',
      name: 'Martínez',
      shortName: 'Martínez',
      country: 'Argentina',
      code: 'ARG',
      number: 23,
      role: 'goalie',
      roleLabel: 'Goalkeeper',
      trait: 'Penalty King',
      tagline: 'Loves a shootout and loves a big save.',
      skin: '#d9a06c',
      skinShade: '#b98150',
      hair: '#2a1b12',
      hairStyle: 'fade',
      kit: '#2fbf6b',
      kitAlt: '#101820',
      accent: '#f4f6f8',
      shorts: '#101820',
      socks: '#2fbf6b',
      boots: '#f7d34a',
      gloves: '#f4f6f8'
    }
  ];

  const SPELLING = [
    { word: 'penalty', clue: 'A free shot from the spot is called a ___.', wrong: ['penelty', 'pennalty'] },
    { word: 'goalkeeper', clue: 'The player who guards the net is the ___.', wrong: ['goalkeaper', 'goalkepper'] },
    { word: 'defender', clue: 'A player whose job is to stop attacks is a ___.', wrong: ['defendar', 'defendor'] },
    { word: 'striker', clue: 'The player whose job is to score goals is the ___.', wrong: ['strikker', 'stryker'] },
    { word: 'stadium', clue: 'The big arena where matches are played is a ___.', wrong: ['stadeum', 'stadiam'] },
    { word: 'referee', clue: 'The official who blows the whistle is the ___.', wrong: ['refere', 'refary'] },
    { word: 'champion', clue: 'The winner of the final is the ___.', wrong: ['champian', 'champyon'] },
    { word: 'victory', clue: 'Winning the match is a ___.', wrong: ['victorey', 'victry'] },
    { word: 'tournament', clue: 'A competition with many teams is a ___.', wrong: ['tornament', 'tournamant'] },
    { word: 'believe', clue: 'To think something is true is to ___ it.', wrong: ['beleive', 'belive'] },
    { word: 'receive', clue: 'To get a pass from a teammate is to ___ it.', wrong: ['recieve', 'receeve'] },
    { word: 'friend', clue: 'A person you like to play with is a ___.', wrong: ['freind', 'frend'] },
    { word: 'because', clue: 'We play football ___ it is fun.', wrong: ['becuase', 'becase'] },
    { word: 'beautiful', clue: 'A lovely curling goal is a ___ goal.', wrong: ['beutiful', 'beautifull'] },
    { word: 'necessary', clue: 'Something you must have is ___.', wrong: ['neccessary', 'necessery'] },
    { word: 'separate', clue: 'To split things apart is to ___ them.', wrong: ['seperate', 'seperrate'] },
    { word: 'captain', clue: 'The leader of the team is the ___.', wrong: ['captian', 'capitan'] },
    { word: 'midfield', clue: 'The middle area of the pitch is the ___.', wrong: ['midfeild', 'midfild'] },
    { word: 'dribble', clue: 'To run with the ball close to your feet is to ___.', wrong: ['dribel', 'dribbel'] },
    { word: 'tackle', clue: 'To take the ball from an opponent is to ___.', wrong: ['tackel', 'tacckle'] },
    { word: 'volley', clue: 'A shot hit before the ball bounces is a ___.', wrong: ['voley', 'vollley'] },
    { word: 'header', clue: 'A shot played with your head is a ___.', wrong: ['hedder', 'hader'] },
    { word: 'whistle', clue: 'The referee blows a ___.', wrong: ['whistel', 'wistle'] },
    { word: 'league', clue: 'A group of teams playing each other is a ___.', wrong: ['leage', 'leauge'] },
    { word: 'trophy', clue: 'The winning team lifts the ___.', wrong: ['trofey', 'trophie'] },
    { word: 'medal', clue: 'A winner wears a ___ around their neck.', wrong: ['medel', 'meddal'] },
    { word: 'score', clue: 'To put the ball in the net is to ___.', wrong: ['scor', 'skore'] },
    { word: 'teammate', clue: 'A player on your side is your ___.', wrong: ['teamate', 'teammat'] },
    { word: 'football', clue: 'The sport played with a round ball is ___.', wrong: ['footbal', 'futball'] },
    { word: 'courage', clue: 'Being brave shows ___.', wrong: ['curage', 'courrage'] },
    { word: 'amazing', clue: 'Something wonderful is ___.', wrong: ['amayzing', 'amasing'] },
    { word: 'exciting', clue: 'A thrilling match is very ___.', wrong: ['exiteing', 'exsiting'] },
    { word: 'favourite', clue: 'The one you like best is your ___.', wrong: ['favourit', 'faverite'] },
    { word: 'keeper', clue: 'A short word for the goalkeeper is ___.', wrong: ['keaper', 'keepar'] },
    { word: 'shot', clue: 'An attempt to score is a ___.', wrong: ['shott', 'shoot'] },
    { word: 'net', clue: 'The ball goes into the ___ when you score.', wrong: ['nett', 'neat'] },
    { word: 'pitch', clue: 'The field where football is played is the ___.', wrong: ['pich', 'pitche'] },
    { word: 'corner', clue: 'A kick from the edge of the pitch is a ___.', wrong: ['cornor', 'coner'] },
    { word: 'kick', clue: 'To hit the ball with your foot is to ___.', wrong: ['kik', 'kic'] },
    { word: 'pass', clue: 'To send the ball to a teammate is to ___.', wrong: ['pas', 'passe'] }
  ];

  const ROLES = {
    striker: {
      id: 'striker',
      label: 'Striker',
      verb: 'score',
      you: 'You are taking the penalty',
      successTitle: 'GOAL!',
      successSub: 'You buried it in the corner.',
      failTitle: 'SAVED!',
      failSub: 'The keeper guessed right.',
      timeoutSub: 'Too slow — the keeper stood tall.',
      cta: 'Play as striker'
    },
    goalie: {
      id: 'goalie',
      label: 'Goalie',
      verb: 'save',
      you: 'You are in goal',
      successTitle: 'SAVED!',
      successSub: 'Huge hands! You kept it out.',
      failTitle: 'GOAL!',
      failSub: 'The striker found the corner.',
      timeoutSub: 'Too slow — the ball hit the net.',
      cta: 'Play as goalie'
    }
  };

  const VENUES = [
    {
      id: 'wembley',
      name: 'Wembley Night',
      short: 'Wembley',
      description: 'Bright lights and a huge home roar.',
      quirk: 'Night lights',
      skyTop: '#101a3a',
      skyBottom: '#334a7a',
      grassTop: '#2c7a42',
      grassBottom: '#164526',
      accent: '#f7d34a',
      weather: 'clear',
      wind: 0
    },
    {
      id: 'maracana',
      name: 'Maracanã Sunset',
      short: 'Maracanã',
      description: 'A golden sky and a party in the stands.',
      quirk: 'Samba crowd',
      skyTop: '#f2784b',
      skyBottom: '#f9c74f',
      grassTop: '#3b8d4f',
      grassBottom: '#1d5a32',
      accent: '#f4f6f8',
      weather: 'clear',
      wind: 0.04
    },
    {
      id: 'azteca',
      name: 'Azteca Evening',
      short: 'Azteca',
      description: 'High altitude makes the ball bend.',
      quirk: 'Thin air',
      skyTop: '#2a2350',
      skyBottom: '#7b5ea7',
      grassTop: '#3f9954',
      grassBottom: '#1c5d31',
      accent: '#ffcf5a',
      weather: 'clear',
      wind: 0.09
    },
    {
      id: 'riverside',
      name: 'Rainy Riverside',
      short: 'Rainy',
      description: 'Slick pitch, swirling wind and puddles.',
      quirk: 'Rain and wind',
      skyTop: '#152535',
      skyBottom: '#3c5663',
      grassTop: '#2d6a43',
      grassBottom: '#153b25',
      accent: '#9bf3be',
      weather: 'rain',
      wind: -0.12
    }
  ];

  const PLAY_ROLES = {
    striker: {
      id: 'striker',
      label: 'Striker',
      description: 'Score the penalties',
      startLabel: 'Play as Striker'
    },
    goalie: {
      id: 'goalie',
      label: 'Goalie',
      description: 'Make the saves',
      startLabel: 'Play as Goalie'
    },
    alternate: {
      id: 'alternate',
      label: 'Alternate',
      description: 'Swap roles each round',
      startLabel: 'Play alternate roles'
    }
  };

  const GEAR = [
    {
      id: 'classic',
      name: 'Classic Boots',
      cost: 0,
      perk: 'The original black-and-white style.',
      bootColor: null,
      gloveColor: null,
      strikerBonus: 0,
      goalieBonus: 0,
      accent: '#f4f6f8'
    },
    {
      id: 'rocket',
      name: 'Rocket Boots',
      cost: 120,
      perk: '+2 coins every time you score.',
      bootColor: '#ff6b4a',
      gloveColor: null,
      strikerBonus: 2,
      goalieBonus: 0,
      accent: '#ffb34a'
    },
    {
      id: 'glue',
      name: 'Glue Gloves',
      cost: 150,
      perk: '+3 coins every time you make a save.',
      bootColor: null,
      gloveColor: '#37d67a',
      strikerBonus: 0,
      goalieBonus: 3,
      accent: '#9bf3be'
    },
    {
      id: 'golden',
      name: 'Golden Gear',
      cost: 300,
      perk: '+3 coins on every goal and save.',
      bootColor: '#f7d34a',
      gloveColor: '#f7d34a',
      strikerBonus: 3,
      goalieBonus: 3,
      accent: '#ffe98a'
    },
    {
      id: 'rainbow',
      name: 'Rainbow Boots',
      cost: 500,
      perk: '+1 coin on every success and a rainbow trail.',
      bootColor: '#ff6b9e',
      gloveColor: '#5ab9ea',
      strikerBonus: 1,
      goalieBonus: 1,
      accent: '#ff9de2'
    }
  ];

  const POWER_UPS = {
    slow: {
      id: 'slow',
      name: 'Slow-Mo',
      short: 'Slow',
      description: '+3 seconds to aim.'
    },
    wall: {
      id: 'wall',
      name: 'Wall Breaker',
      short: 'Break',
      description: 'Smash the defender wall, or earn +5 coins.'
    },
    magnet: {
      id: 'magnet',
      name: 'Magnet Ball',
      short: 'Magnet',
      description: 'Bend the ball and earn +5 coins.'
    }
  };

  const CUP_STAGES = [
    { id: 'quarter', name: 'Quarter-final', short: 'QF', reward: 25 },
    { id: 'semi', name: 'Semi-final', short: 'SF', reward: 50 },
    { id: 'final', name: 'Cup Final', short: 'Final', reward: 100 }
  ];

  const ACHIEVEMENTS = [
    {
      id: 'first-goal',
      name: 'First Strike',
      description: 'Score your first goal.',
      metric: 'goals',
      target: 1,
      reward: 10
    },
    {
      id: 'safe-hands',
      name: 'Safe Hands',
      description: 'Make your first save.',
      metric: 'saves',
      target: 1,
      reward: 10
    },
    {
      id: 'perfect-five',
      name: 'Perfect Five',
      description: 'Get all five answers right.',
      metric: 'perfects',
      target: 1,
      reward: 40
    },
    {
      id: 'hot-streak',
      name: 'On Fire',
      description: 'Build a five-answer streak.',
      metric: 'bestStreak',
      target: 5,
      reward: 30
    },
    { id: 'cup-winner', name: 'Cup Winner', description: 'Win the Cup.', metric: 'cupWins', target: 1, reward: 50 },
    {
      id: 'trick-star',
      name: 'Trick Star',
      description: 'Hit 10 trick-shot targets.',
      metric: 'trickHits',
      target: 10,
      reward: 30
    },
    {
      id: 'scout-master',
      name: 'Scout Master',
      description: 'Hit 10 SCOUT zones.',
      metric: 'scoutHits',
      target: 10,
      reward: 30
    },
    {
      id: 'coin-collector',
      name: 'Coin Collector',
      description: 'Earn 500 coins in total.',
      metric: 'coinsEarned',
      target: 500,
      reward: 50
    },
    {
      id: 'daily-habit',
      name: 'Daily Habit',
      description: 'Play the Daily Challenge on three days in a row.',
      metric: 'dailyStreak',
      target: 3,
      reward: 40
    },
    {
      id: 'rival-slayer',
      name: 'Rival Slayer',
      description: 'Beat three rival keepers.',
      metric: 'rivalsBeaten',
      target: 3,
      reward: 50
    },
    {
      id: 'duel-champion',
      name: 'Duel Champion',
      description: 'Win a Friend Duel.',
      metric: 'duelWins',
      target: 1,
      reward: 30
    },
    {
      id: 'trick-champion',
      name: 'Trick Champion',
      description: 'Hit all five targets in Trick Shots.',
      metric: 'trickPerfects',
      target: 1,
      reward: 40
    }
  ];

  const CELEBRATIONS = [
    { id: 'fist-pump', name: 'Fist Pump', level: 1, text: 'Fist pump!' },
    { id: 'knee-slide', name: 'Knee Slide', level: 2, text: 'Knee slide!' },
    { id: 'siu', name: 'Siuuu', level: 3, text: 'Siuuu!' },
    { id: 'shush', name: 'Shush', level: 4, text: 'Shush!' },
    { id: 'backflip', name: 'Backflip', level: 5, text: 'Backflip!' }
  ];

  const RIVALS = [
    { id: 'alisson', name: 'Alisson', nickname: 'Safe Hands', reward: 30, taunt: 'Nothing gets past these gloves.' },
    {
      id: 'courtois',
      name: 'Courtois',
      nickname: 'The Wall',
      reward: 40,
      taunt: 'You will not find a way through The Wall.'
    },
    { id: 'martinez', name: 'Martínez', nickname: 'Penalty King', reward: 50, taunt: 'I love a shootout. Do you?' },
    { id: 'kane', name: 'Kane', nickname: 'Captain Cool', reward: 60, taunt: 'Cool head. Safe hands. Good luck.' },
    { id: 'mbappe', name: 'Mbappé', nickname: 'Lightning', reward: 75, taunt: 'Blink and it is already saved.' }
  ];

  const CUSTOM_OPTIONS = {
    skins: [
      { value: '#8d5a3b', shade: '#71452c', label: 'Deep' },
      { value: '#b97a4f', shade: '#965d39', label: 'Warm' },
      { value: '#c98a5b', shade: '#a66f46', label: 'Tan' },
      { value: '#d9a06c', shade: '#b98150', label: 'Golden' },
      { value: '#e3b58e', shade: '#c2936b', label: 'Light' },
      { value: '#e8c39e', shade: '#c9a27a', label: 'Fair' }
    ],
    hairColours: [
      { value: '#1a1210', label: 'Black' },
      { value: '#3a2417', label: 'Dark brown' },
      { value: '#6b4a2f', label: 'Brown' },
      { value: '#e7c86a', label: 'Blond' },
      { value: '#a33c2f', label: 'Ginger' }
    ],
    hairStyles: [
      { value: 'short', label: 'Short' },
      { value: 'buzz', label: 'Buzz' },
      { value: 'curl', label: 'Curls' },
      { value: 'curltop', label: 'Curly top' },
      { value: 'side', label: 'Side part' },
      { value: 'slick', label: 'Slick' },
      { value: 'bun', label: 'Bun' },
      { value: 'fade', label: 'Fade' }
    ],
    kits: [
      { value: 'red', kit: '#c8102e', kitAlt: '#f4f6f8', accent: '#f7d34a', label: 'Red' },
      { value: 'blue', kit: '#1b3f9e', kitAlt: '#f4f6f8', accent: '#ff6b4a', label: 'Blue' },
      { value: 'green', kit: '#0f8a4d', kitAlt: '#101820', accent: '#f7d34a', label: 'Green' },
      { value: 'yellow', kit: '#f2c94c', kitAlt: '#101820', accent: '#0f9d58', label: 'Yellow' },
      { value: 'purple', kit: '#6c4bb6', kitAlt: '#f4f6f8', accent: '#ffcf5a', label: 'Purple' },
      { value: 'orange', kit: '#ff7a3c', kitAlt: '#101820', accent: '#f4f6f8', label: 'Orange' }
    ]
  };

  const QUESTION_MODES = {
    both: {
      id: 'both',
      label: 'Mixed',
      fullLabel: 'Mixed questions',
      description: '3 spelling + 2 maths',
      spellingRounds: 3,
      mathRounds: 2
    },
    math: {
      id: 'math',
      label: 'Maths',
      fullLabel: 'Maths only',
      description: '5 maths questions',
      spellingRounds: 0,
      mathRounds: 5
    },
    spelling: {
      id: 'spelling',
      label: 'Spelling',
      fullLabel: 'Spelling only',
      description: '5 spelling questions',
      spellingRounds: 5,
      mathRounds: 0
    }
  };

  window.FootballData = {
    CHARACTERS: CHARACTERS,
    SPELLING: SPELLING,
    ROLES: ROLES,
    PLAY_ROLES: PLAY_ROLES,
    VENUES: VENUES,
    QUESTION_MODES: QUESTION_MODES,
    GEAR: GEAR,
    POWER_UPS: POWER_UPS,
    CUP_STAGES: CUP_STAGES,
    CUSTOM_OPTIONS: CUSTOM_OPTIONS,
    ACHIEVEMENTS: ACHIEVEMENTS,
    CELEBRATIONS: CELEBRATIONS,
    RIVALS: RIVALS,
    ROUNDS: 5,
    TIME_LIMIT: 10000
  };
})();
