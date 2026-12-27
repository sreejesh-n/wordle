const r = require("raylib");
const { createGrid } = require("./grid");
const { toggleTheme } = require("../assets/pallette");
const { getRandomValue, calcOffset } = require("./geometry");

const GAME_STATUS = {
  WON: "WON",
  LOSE: "LOSE",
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

const drawGameResult = (status, targetWord, screen) => {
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
  state.status = GAME_STATUS.LOSE;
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

const isGameOver = (status) => status !== GAME_STATUS.PLAYING;

const getFontStyle = () =>
  r.LoadFontEx("./assets/fonts/LibreFranklin-Bold.ttf", 160, 0, 0);

const getFontConfig = () => ({
  style: getFontStyle(),
  size: {
    cell: 60,
    message: { title: 40, body: 24 },
    button: 22,
    toast: 38,
  },
  spacing: 1,
});

const createToastConfig = (width, height, screen) => {
  const x = calcOffset(screen.width, width);
  const y = calcOffset(screen.height, height);

  return {
    rec: { x, y, width, height },
    message: "",
    isVisible: false,
    life: 0,
  };
};

const triggerToast = (message, toastConfig) => {
  toastConfig.isVisible = true;
  toastConfig.message = message;
};

const resetToast = (toastConfig) => {
  toastConfig.isVisible = false;
  toastConfig.message = "";
  toastConfig.life = 0;
};

const calcTextOffset = (rec, message, font) => {
  const { size, spacing } = font;
  const textSize = r.MeasureTextEx(font.style, message, size.toast, spacing);

  return {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };
};

const drawToast = (toastConfig, font, THEME) => {
  const { toast } = THEME;
  const { rec, message } = toastConfig;
  const { style, size, spacing } = font;
  const textOffset = calcTextOffset(rec, message, font);

  r.DrawRectangleRounded(rec, 0.1, 360, toast.background);
  r.DrawTextEx(style, message, textOffset, size.toast, spacing, toast.text);
};

const handleToast = (toastConfig, dt) => {
  toastConfig.life += dt;

  if (toastConfig.life > 1) {
    resetToast(toastConfig);
  }
};

const createGame = (screen) => {
  const state = {
    status: GAME_STATUS.PLAYING,
    attempt: 0,
    maxAttempts: 6,
  };
  const font = getFontConfig();
  const toastConfig = createToastConfig(340, 120, screen);
  const grid = createGrid(screen, state, font);
  const targetWord = selectRandomWord();

  return {
    draw: function (THEME) {
      grid.draw(THEME);

      if (toastConfig.isVisible) {
        drawToast(toastConfig, font, THEME);
      }

      if (isGameOver(state.status)) {
        drawGameResult(state.status, targetWord, screen);
      }
    },
    update: function (keyPressed, dt) {
      if (isGameOver(state.status)) {
        return;
      }

      if (toastConfig.isVisible) {
        handleToast(toastConfig, dt);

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
          triggerToast("Too short", toastConfig);
          return;
        }
        grid.validateWord(targetWord);
        submitGuess(currentGuess, targetWord, state);
      }

      if (isTab(keyPressed)) {
        toggleTheme();
      }
    },
    unloadFont: function () {
      r.UnloadFont(font.style);
    },
  };
};

module.exports = { createGame };
