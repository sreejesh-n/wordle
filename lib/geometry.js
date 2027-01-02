const r = require("raylib");

const getRandomValue = (min, max) => min + Math.random() * (max - min);

const calcOffset = (outer, inner) => (outer - inner) / 2;

const calcTextOffset = (rec, text, fontStyle, fontSize, fontSpacing) => {
  const textSize = r.MeasureTextEx(fontStyle, text, fontSize, fontSpacing);

  return {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };
};

const checkCollisionPointRec = (point, rec) =>
  point.x >= rec.x &&
  point.x <= rec.x + rec.width &&
  point.y >= rec.y &&
  point.y <= rec.y + rec.height;

module.exports = {
  calcOffset,
  getRandomValue,
  calcTextOffset,
  checkCollisionPointRec,
};
