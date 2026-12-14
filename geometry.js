const calcOffset = function (outer, inner) {
  return (outer - inner) / 2;
};

const getRandomValue = (min, max) => min + Math.random() * (max - min);

module.exports = { calcOffset, getRandomValue };
