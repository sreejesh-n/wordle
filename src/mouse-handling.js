const r = require("raylib");

const isMouseOverRec = (rec) => {
  const mousePos = r.GetMousePosition();

  return (
    mousePos.x >= rec.x &&
    mousePos.x <= rec.x + rec.width &&
    mousePos.y >= rec.y &&
    mousePos.y <= rec.y + rec.height
  );
};

module.exports = { isMouseOverRec };
