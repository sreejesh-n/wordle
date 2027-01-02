const r = require("raylib");
const { createGrid } = require("./grid");
const { getRandomValue, calcOffset } = require("../lib/geometry");
const { createThemeManager } = require("../lib/theme");
const { createToast } = require("../lib/toast");
const { isMouseOverRec } = require("./mouse-handling");

const GAME_STATUS = {
  WON: "WON",
  LOST: "LOST",
  PLAYING: "PLAYING",
};

const SCREENS = {
  MENU: "MENU",
  GAME: "GAME",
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

const drawImage = (image, rec) => {
  const source = { x: 0, y: 0, width: image.width, height: image.height };
  const origin = { x: 0, y: 0 };
  const rotation = 0;
  const tint = r.WHITE;

  r.DrawTexturePro(image, source, rec, origin, rotation, tint);
};

const drawButton = (button, rec) => {
  if (isMouseOverRec(rec)) {
    drawImage(button.hover, rec);
    return;
  }

  drawImage(button.normal, rec);
};

const buttonPressed = (buttonRec) => {
  return (
    isMouseOverRec(buttonRec) && r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)
  );
};

const createMainMenu = (screen, state) => {
  const imageRecs = {
    menu: { x: 0, y: 0, width: screen.width, height: screen.height },
    buttons: {
      challenge: { x: 652, y: 24, width: 56, height: 56 },
      settings: { x: 720, y: 24, width: 56, height: 56 },
      play: { x: 220, y: 454, width: 360, height: 84 },
      howToPlay: { x: 230, y: 562, width: 340, height: 76 },
    },
  };

  return {
    draw: function (THEME) {
      const { images } = THEME;

      drawImage(images.menu, imageRecs.menu);
      drawButton(images.buttons.challenge, imageRecs.buttons.challenge);
      drawButton(images.buttons.settings, imageRecs.buttons.settings);
      drawButton(images.buttons.play, imageRecs.buttons.play);
      drawButton(images.buttons.howToPlay, imageRecs.buttons.howToPlay);
    },
    update: function () {
      if (buttonPressed(imageRecs.buttons.play)) {
        state.currentScreen = SCREENS.GAME;
      }
    },
  };
};

const getFontStyle = () =>
  r.LoadFontEx("./assets/fonts/LibreFranklin-Bold.ttf", 160, 0, 0);

const getFontConfig = () => ({
  style: getFontStyle(),
  cellSize: 60,
  toastSize: 38,
  spacing: 1,
});

const createGame = (screen) => {
  const state = {
    status: GAME_STATUS.PLAYING,
    attempt: 0,
    maxAttempts: 6,
    currentScreen: SCREENS.MENU,
  };
  const font = getFontConfig();
  const themeManager = createThemeManager();
  const grid = createGrid(screen, state, font);
  const toast = createToast(340, 120, screen, font);
  const targetWord = selectRandomWord();
  const mainMenu = createMainMenu(screen, state);

  return {
    draw: function () {
      const THEME = themeManager.getTheme();

      switch (state.currentScreen) {
        case SCREENS.MENU:
          mainMenu.draw(THEME);
          break;

        case SCREENS.GAME:
          grid.draw(THEME);
          drawGameResult(state.status, targetWord, screen);
          break;
      }

      toast.draw(THEME);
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

      if (keyPressed === r.KEY_SPACE) {
        state.currentScreen = SCREENS.GAME;
      }

      toast.update(dt);
      mainMenu.update();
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
