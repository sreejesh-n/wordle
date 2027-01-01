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

const calcUniformScaleFactor = (screenSize, referenceSize) =>
  Math.min(
    screenSize.width / referenceSize.width,
    screenSize.height / referenceSize.height,
  );

const getScreenConfig = (screen) => {
  const REFERENCE_SCREEN = { width: 800, height: 900 };

  const scale = calcUniformScaleFactor(screen, REFERENCE_SCREEN);

  const scaledReferenceSize = {
    width: REFERENCE_SCREEN.width * scale,
    height: REFERENCE_SCREEN.height * scale,
  };

  const offset = {
    x: calcOffset(screen.width, scaledReferenceSize.width),
    y: calcOffset(screen.height, scaledReferenceSize.height),
  };

  return { ...screen, scale, offset };
};

module.exports = {
  calcOffset,
  getRandomValue,
  calcTextOffset,
  getScreenConfig,
};
