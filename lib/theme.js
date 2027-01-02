const r = require("raylib");

const loadImage = (image, theme) =>
  r.LoadTexture(
    `/Users/sreejeshn/workspace/wordle/assets/images/${theme}/${image}.png`,
  );

const createThemeManager = () => {
  const THEMES = {
    dark: {
      general: {
        background: { r: 19, g: 20, b: 28, a: 255 },
        text: { r: 255, g: 255, b: 255, a: 255 },
        secondaryText: { r: 160, g: 160, b: 160, a: 255 },
        border: { r: 58, g: 58, b: 60, a: 255 },
      },

      board: {
        correct: { r: 121, g: 184, b: 81, a: 255 },
        present: { r: 243, g: 194, b: 55, a: 255 },
        absent: { r: 62, g: 64, b: 84, a: 255 },
        empty: { r: 25, g: 26, b: 36, a: 255 },
        emptyBorder: { r: 102, g: 106, b: 133, a: 255 },
        highlight: { r: 255, g: 255, b: 255, a: 255 },
        inputText: { r: 255, g: 255, b: 255, a: 255 },
        evaluatedText: { r: 255, g: 255, b: 255, a: 255 },
      },

      toast: {
        background: { r: 41, g: 43, b: 58, a: 255 },
        text: { r: 255, g: 255, b: 255, a: 255 },
      },

      result: {
        overlay: { r: 0, g: 0, b: 0, a: 175 },
        popupBackground: { r: 35, g: 36, b: 38, a: 255 },

        win: {
          title: { r: 110, g: 190, b: 105, a: 255 },
          message: { r: 255, g: 255, b: 255, a: 255 },
        },

        loss: {
          title: { r: 235, g: 95, b: 95, a: 255 },
          message: { r: 220, g: 220, b: 220, a: 255 },
        },
      },

      images: {
        menu: loadImage("menu", "dark"),

        buttons: {
          challenge: {
            normal: loadImage("challenge-button", "dark"),
            hover: loadImage("challenge-button-hover", "dark"),
          },

          howToPlay: {
            normal: loadImage("how-to-play-button", "dark"),
            hover: loadImage("how-to-play-button-hover", "dark"),
          },

          play: {
            normal: loadImage("play-button", "dark"),
            hover: loadImage("play-button-hover", "dark"),
          },

          settings: {
            normal: loadImage("settings-button", "dark"),
            hover: loadImage("settings-button-hover", "dark"),
          },
        },
      },
    },

    light: {
      general: {
        background: { r: 255, g: 255, b: 255, a: 255 },
        text: { r: 26, g: 26, b: 27, a: 255 },
        secondaryText: { r: 120, g: 124, b: 128, a: 255 },
        border: { r: 211, g: 214, b: 218, a: 255 },
      },

      board: {
        correct: { r: 121, g: 184, b: 81, a: 255 },
        present: { r: 243, g: 194, b: 55, a: 255 },
        absent: { r: 164, g: 174, b: 196, a: 255 },
        empty: { r: 251, g: 252, b: 255, a: 255 },
        emptyBorder: { r: 192, g: 197, b: 211, a: 255 },
        highlight: { r: 0, g: 0, b: 0, a: 255 },
        inputText: { r: 57, g: 62, b: 76, a: 255 },
        evaluatedText: { r: 255, g: 255, b: 255, a: 255 },
      },

      toast: {
        background: { r: 241, g: 242, b: 246, a: 255 },
        text: { r: 26, g: 26, b: 27, a: 255 },
      },

      result: {
        overlay: { r: 0, g: 0, b: 0, a: 110 },
        popupBackground: { r: 255, g: 255, b: 255, a: 255 },

        win: {
          title: { r: 65, g: 125, b: 62, a: 255 },
          message: { r: 45, g: 46, b: 48, a: 255 },
        },

        loss: {
          title: { r: 195, g: 65, b: 65, a: 255 },
          message: { r: 80, g: 82, b: 86, a: 255 },
        },
      },

      images: {
        menu: loadImage("menu", "light"),

        buttons: {
          challenge: {
            normal: loadImage("challenge-button", "light"),
            hover: loadImage("challenge-button-hover", "light"),
          },

          howToPlay: {
            normal: loadImage("how-to-play-button", "light"),
            hover: loadImage("how-to-play-button-hover", "light"),
          },

          play: {
            normal: loadImage("play-button", "light"),
            hover: loadImage("play-button-hover", "light"),
          },

          settings: {
            normal: loadImage("settings-button", "light"),
            hover: loadImage("settings-button-hover", "light"),
          },
        },
      },
    },
  };

  let currentTheme = THEMES.dark;

  return {
    toggleTheme: function () {
      currentTheme = currentTheme === THEMES.dark ? THEMES.light : THEMES.dark;
    },
    getTheme: function () {
      return currentTheme;
    },
  };
};

module.exports = { createThemeManager };
