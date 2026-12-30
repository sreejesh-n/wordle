const r = require("raylib");
const { createGrid } = require("./grid");
const { getRandomValue, calcOffset, calcTextOffset } = require("./geometry");
const { createThemeManager } = require("./theme-manager");

const GAME_STATUS = {
  WON: "WON",
  LOST: "LOST",
  PLAYING: "PLAYING",
};

const selectRandomWord = () => {
  const words = [
    "CRANE",
    "BLINK",
    "STORM",
    "PLANT",
    "GRAPE",
    "FLAME",
    "BRICK",
    "CHESS",
    "CLOUD",
    "DREAM",
  ];
  const randomIndex = Math.floor(getRandomValue(0, words.length));

  console.log(words[randomIndex]);

  return words[randomIndex];
};

const toChar = (key) => String.fromCharCode(key);

const isBackspace = (key) => key === r.KEY_BACKSPACE;

const isLetter = (key) => key >= r.KEY_A && key <= r.KEY_Z;

const isTab = (key) => key === r.KEY_TAB;

const canAddLetter = (currentGuess, targetWord) =>
  currentGuess.length < targetWord.length;

const isEnter = (key) => key === r.KEY_ENTER;

const isGuessComplete = (currentGuess, targetWord) =>
  currentGuess.length === targetWord.length;

const hasReachedMaxAttempts = (state) => state.attempt >= state.maxAttempts;

const createMessageBox = (width, height, screen) => ({
  x: calcOffset(screen.width, width),
  y: calcOffset(screen.height, height),
  width,
  height,
});

const getMessage = (status, targetWord) => {
  if (status === GAME_STATUS.WON) {
    return "You Won!";
  }

  return `You Lost!\nThe answer was ${targetWord}`;
};

const isGameOver = (status) => status !== GAME_STATUS.PLAYING;

const drawGameResult = (status, targetWord, screen) => {
  if (!isGameOver(status)) {
    return;
  }

  const bgColor = { r: 0, g: 0, b: 0, a: 120 };
  const messageBox = createMessageBox(400, 400, screen);
  const message = getMessage(status, targetWord);

  r.DrawRectangle(0, 0, screen.width, screen.height, bgColor);
  r.DrawRectangleRounded(messageBox, 0.08, 360, r.WHITE);
  r.DrawText(message, messageBox.x + 10, messageBox.y + 10, 30, r.BLACK);
};

const isCorrectGuess = (currentGuess, targetWord) =>
  currentGuess === targetWord;

const endGameWithWin = (state) => {
  state.status = GAME_STATUS.WON;
};

const endGameWithLoss = (state) => {
  state.status = GAME_STATUS.LOST;
};

const submitGuess = (currentGuess, targetWord, state) => {
  state.attempt++;

  if (isCorrectGuess(currentGuess, targetWord)) {
    endGameWithWin(state);
    return;
  }

  if (hasReachedMaxAttempts(state)) {
    endGameWithLoss(state);
  }
};

const getFontStyle = () =>
  r.LoadFontEx("./assets/fonts/LibreFranklin-Bold.ttf", 160, 0, 0);

const getFontConfig = () => ({
  style: getFontStyle(),
  cellSize: 60,
  toastSize: 38,
  spacing: 1,
});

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

const createGame = (screen) => {
  const state = {
    status: GAME_STATUS.PLAYING,
    attempt: 0,
    maxAttempts: 6,
  };
  const font = getFontConfig();
  const themeManager = createThemeManager();
  const grid = createGrid(screen, state, font);
  const toast = createToast(340, 120, screen, font);
  const targetWord = selectRandomWord();

  return {
    draw: function () {
      const THEME = themeManager.getTheme();

      grid.draw(THEME);
      toast.draw(THEME);
      drawGameResult(state.status, targetWord, screen);
    },
    update: function (keyPressed, dt) {
      if (isGameOver(state.status)) {
        return;
      }

      const currentGuess = grid.getCurrentGuess();

      if (isBackspace(keyPressed)) {
        grid.clearLetter();
      }

      if (isLetter(keyPressed) && canAddLetter(currentGuess, targetWord)) {
        grid.addLetter(toChar(keyPressed));
      }

      if (isEnter(keyPressed)) {
        if (!isGuessComplete(currentGuess, targetWord)) {
          toast.trigger("Too short");
          return;
        }

        grid.validateWord(targetWord);
        submitGuess(currentGuess, targetWord, state);
      }

      if (isTab(keyPressed)) {
        themeManager.toggleTheme();
      }

      toast.update(dt);
    },
    getTheme: function () {
      return themeManager.getTheme();
    },
    unloadFont: function () {
      r.UnloadFont(font.style);
    },
  };
};

module.exports = { createGame };
