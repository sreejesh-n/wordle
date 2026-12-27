const calcOffset = (outer, inner) => (outer - inner) / 2;

const getRandomValue = (min, max) => min + Math.random() * (max - min);

module.exports = { calcOffset, getRandomValue };
