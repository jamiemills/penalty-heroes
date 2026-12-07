(function () {
  'use strict';

  const Data = window.FootballData;

  function randInt(random, min, max) {
    return min + Math.floor(random() * (max - min + 1));
  }

  function shuffle(items, random) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const value = copy[i];
      copy[i] = copy[j];
      copy[j] = value;
    }
    return copy;
  }

  function uniqueChoices(answer, candidates, random, spread) {
    const values = [answer];
    const pool = candidates.slice();
    while (pool.length && values.length < 3) {
      const index = Math.floor(random() * pool.length);
      const value = pool.splice(index, 1)[0];
      if (Number.isInteger(value) && value >= 0 && values.indexOf(value) < 0) {
        values.push(value);
      }
    }
    let offset = 1;
    while (values.length < 3) {
      const step = spread || 1;
      const value = Math.max(0, answer + (values.length % 2 === 0 ? 1 : -1) * offset * step);
      if (values.indexOf(value) < 0) {
        values.push(value);
      }
      offset += 1;
    }
    return shuffle(values, random);
  }

  function mathRound(random, difficulty) {
    const kinds =
      difficulty < 2
        ? ['add', 'add', 'take']
        : difficulty < 4
          ? ['add', 'take', 'times', 'missing']
          : ['times', 'missing', 'divide', 'take'];
    const kind = kinds[Math.floor(random() * kinds.length)];
    let prompt = '';
    let answer = 0;
    let candidates = [];

    if (kind === 'add') {
      const a = randInt(random, difficulty < 2 ? 2 : 8, difficulty < 2 ? 9 : 24);
      const b = randInt(random, 2, difficulty < 2 ? 9 : 19);
      answer = a + b;
      prompt = a + ' + ' + b + ' = ?';
      candidates = [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10, b];
    } else if (kind === 'take') {
      const a = randInt(random, 8, difficulty < 2 ? 18 : 32);
      const b = randInt(random, 2, a - 1);
      answer = a - b;
      prompt = a + ' − ' + b + ' = ?';
      candidates = [answer + 1, answer - 1, answer + 2, a + b, answer + 10, b];
    } else if (kind === 'times') {
      const a = randInt(random, 2, difficulty < 4 ? 6 : 9);
      const b = randInt(random, 2, difficulty < 4 ? 6 : 9);
      answer = a * b;
      prompt = a + ' × ' + b + ' = ?';
      candidates = [answer + a, answer - a, answer + 1, answer - 1, a + b, answer + b];
    } else if (kind === 'missing') {
      const a = randInt(random, 2, 12);
      const b = randInt(random, 2, 12);
      answer = b;
      prompt = a + ' + ? = ' + (a + b);
      candidates = [answer + 1, answer - 1, answer + 2, a, answer + 10];
    } else {
      const b = randInt(random, 2, 6);
      answer = randInt(random, 2, 9);
      const a = answer * b;
      prompt = a + ' ÷ ' + b + ' = ?';
      candidates = [answer + 1, answer - 1, answer + 2, b, answer + 3];
    }

    const choices = uniqueChoices(answer, candidates, random, difficulty < 2 ? 1 : 2);
    return {
      type: 'math',
      typeLabel: 'Quick maths',
      prompt: prompt,
      speech: prompt.replace('×', 'times').replace('÷', 'divided by').replace('−', 'minus').replace('?', 'what'),
      answer: String(answer),
      choices: choices.map(String),
      correctIndex: choices.indexOf(answer),
      hint: 'Work it out, then tap the answer.'
    };
  }

  function spellingPool() {
    return (Data && Data.SPELLING) || [];
  }

  function makeSpellingRound(entry, random) {
    const answer = entry.word;
    const choices = shuffle([answer].concat(entry.wrong.slice(0, 2)), random);
    return {
      type: 'spelling',
      typeLabel: 'Spelling',
      prompt: entry.clue,
      speech: entry.clue.replace('___', 'blank'),
      answer: answer,
      choices: choices,
      correctIndex: choices.indexOf(answer),
      hint: 'Tap the correct spelling.'
    };
  }

  function createRounds(random, mode) {
    const source = typeof random === 'function' ? random : Math.random;
    const modes = (Data && Data.QUESTION_MODES) || {};
    const selected = modes[mode] || modes.both || { spellingRounds: 3, mathRounds: 2 };
    const spellingCount = selected.spellingRounds || 0;
    const mathCount = selected.mathRounds || 0;
    const words = shuffle(spellingPool(), source).slice(0, spellingCount);
    const rounds = words.map(function (entry) {
      return makeSpellingRound(entry, source);
    });
    const difficulties = mathCount === 5 ? [1, 2, 3, 4, 5] : [1, 4];
    for (let i = 0; i < mathCount; i += 1) {
      rounds.push(mathRound(source, difficulties[i] || 1));
    }
    return shuffle(rounds, source);
  }

  window.PenaltyQuestions = {
    createRounds: createRounds,
    mathRound: mathRound,
    shuffle: shuffle
  };
})();
