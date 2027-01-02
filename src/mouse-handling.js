const r = require("raylib");
const { checkCollisionPointRec } = require("../lib/geometry");

const isMouseOverRec = (rec) => {
  const mousePos = r.GetMousePosition();

  return checkCollisionPointRec(mousePos, rec);
};

module.exports = { isMouseOverRec };
