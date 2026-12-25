const r = require("raylib");
const { getRandomValue, calcOffset } = require("./geometry");
const { createGrid } = require("./grid");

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

const handleLetter = (input, key) => input.push(toChar(key));

const canAcceptLetter = (input, targetWord) => input.length < targetWord.length;

const isSubmit = (key) => key === r.KEY_ENTER;

const canSubmitGuess = (input, targetWord) =>
  input.length === targetWord.length;

const hasReachedMaxAttempts = (state) => state.attempt >= state.maxAttempts;

const createMessageBox = (width, height, screen) => ({
  x: calcOffset(screen.width, width),
  y: calcOffset(screen.height, height),
  width,
  height,
});

const getMessage = (hasPlayerWon, targetWord) => {
  if (hasPlayerWon) {
    return "You Won!";
  }

  return `You Lost!\nThe answer was ${targetWord}`;
};

const drawGameResult = (hasPlayerWon, targetWord, screen) => {
  const bgColor = { r: 0, g: 0, b: 0, a: 120 };
  const messageBox = createMessageBox(400, 400, screen);
  const message = getMessage(hasPlayerWon, targetWord);

  r.DrawRectangle(0, 0, screen.width, screen.height, bgColor);
  r.DrawRectangleRounded(messageBox, 0.08, 360, r.WHITE);
  r.DrawText(message, messageBox.x + 10, messageBox.y + 10, 30, r.BLACK);
};

const isWinningGuess = (input, targetWord) => input.join("") === targetWord;

const endGameWithWin = (state) => {
  state.hasPlayerWon = true;
  state.isOver = true;
};

const endGameWithLoss = (state) => {
  state.isOver = true;
};

const handleSubmit = (input, targetWord, state) => {
  if (isWinningGuess(input, targetWord)) {
    endGameWithWin(state);
  }

  input.splice(0);
  state.attempt++;
};

const getFontStyle = () =>
  r.LoadFontEx(
    "/Users/sreejeshn/workspace/wordle/assets/fonts/LibreFranklin-Bold.ttf",
    160,
    0,
    0,
  );

const createGame = (screen) => {
  const state = {
    isOver: false,
    hasPlayerWon: false,
    attempt: 0,
    maxAttempts: 6,
  };
  const font = getFontStyle();
  const grid = createGrid(screen, state, font);
  const inputBuffer = [];
  const targetWord = selectRandomWord();

  return {
    draw: function () {
      grid.draw();

      if (state.hasPlayerWon || state.isOver) {
        drawGameResult(state.hasPlayerWon, targetWord, screen);
      }
    },
    update: function (keyPressed) {
      if (state.isOver) {
        return;
      }

      if (isBackspace(keyPressed)) {
        inputBuffer.pop();
        grid.clearCell();
      }

      if (isLetter(keyPressed) && canAcceptLetter(inputBuffer, targetWord)) {
        handleLetter(inputBuffer, keyPressed);
        grid.setRowWord(inputBuffer);
      }

      if (isSubmit(keyPressed) && canSubmitGuess(inputBuffer, targetWord)) {
        grid.validateWord(targetWord);
        handleSubmit(inputBuffer, targetWord, state);
      }

      if (hasReachedMaxAttempts(state)) {
        endGameWithLoss(state);
      }
    },
    unloadFont: function () {
      r.UnloadFont(font);
    },
  };
};

module.exports = { createGame };
