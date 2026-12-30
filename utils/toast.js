const r = require("raylib");
const { calcOffset, calcTextOffset } = require("../src/geometry");

const createToast = (width, height, screen, font) => {
  const config = { isVisible: false, life: 0, duration: 1 };
  const rec = {
    x: calcOffset(screen.width, width),
    y: calcOffset(screen.height, height),
    width,
    height,
  };

  let text = "";

  return {
    draw: function (THEME) {
      if (!config.isVisible) {
        return;
      }

      const { toast } = THEME;
      const { style, toastSize, spacing } = font;
      const textOffset = calcTextOffset(rec, text, style, toastSize, spacing);

      r.DrawRectangleRounded(rec, 0.2, 360, toast.background);
      r.DrawTextEx(style, text, textOffset, toastSize, spacing, toast.text);
    },
    trigger: function (message) {
      text = message;
      config.isVisible = true;
    },
    update: function (dt) {
      if (!config.isVisible) {
        return;
      }

      config.life += dt;

      if (config.life >= config.duration) {
        text = "";
        config.life = 0;
        config.isVisible = false;
      }
    },
    isVisible: function () {
      return config.isVisible;
    },
  };
};

module.exports = { createToast };
