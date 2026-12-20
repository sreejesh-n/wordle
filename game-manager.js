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
    "DREAM",
  ];
  const randomIndex = Math.floor(getRandomValue(0, words.length));

  console.log(words[randomIndex]);

  return words[randomIndex];
};

const toChar = (key) => String.fromCharCode(key);

const isBackspace = (key) => key === r.KEY_BACKSPACE;

const handleBackspace = (input, currentRow) => {
  const lastIndex = input.length - 1;

  if (lastIndex < 0) {
    return;
  }

  input.pop();
  currentRow[lastIndex].letter = "";
};

const isLetter = (key) => key >= r.KEY_A && key <= r.KEY_Z;

const handleLetter = (input, key) => input.push(toChar(key));

const canAcceptLetter = (input, targetWord) => input.length < targetWord.length;

const isSubmit = (key) => key === r.KEY_ENTER;

const canSubmitGuess = (input, targetWord) =>
  input.length === targetWord.length;

const hasReachedMaxAttempts = (state) => state.attempt >= state.maxAttempts;

const addInputToGrid = (input, currentRow) =>
  input.forEach((letter, index) => {
    currentRow[index].letter = letter;
  });

const markCorrectLetters = (row, targetWord) =>
  row.forEach((cell, index) => {
    cell.state = cell.letter === targetWord[index] ? "correct" : cell.state;
  });

const isLetterPresent = (cell, frequencyMap) =>
  cell.state !== "correct" && frequencyMap[cell.letter] > 0;

const markMisplacedLetters = (row, targetWord) => {
  const frequencyMap = getRemainingLetters(row, targetWord);

  row.forEach((cell) => {
    if (isLetterPresent(cell, frequencyMap)) {
      cell.state = "present";
      frequencyMap[cell.letter]--;
    }
  });
};

const markAbsentLetters = (row) =>
  row.forEach((cell) => {
    cell.state = cell.state === "empty" ? "absent" : cell.state;
  });

const getRemainingLetters = (row, targetWord) =>
  row.reduce((frequencyMap, cell, index) => {
    if (cell.state !== "correct") {
      const letter = targetWord[index];

      frequencyMap[letter] = (frequencyMap[letter] || 0) + 1;
    }

    return frequencyMap;
  }, {});

const validateRow = (row, targetWord) => {
  markCorrectLetters(row, targetWord);
  markMisplacedLetters(row, targetWord);
  markAbsentLetters(row);
};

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

const handleSubmit = (input, currentRow, targetWord, state) => {
  validateRow(currentRow, targetWord);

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

      const currentRow = grid.getRow(state.attempt);

      if (isBackspace(keyPressed)) {
        handleBackspace(inputBuffer, currentRow);
      }

      if (isLetter(keyPressed) && canAcceptLetter(inputBuffer, targetWord)) {
        handleLetter(inputBuffer, keyPressed);
        addInputToGrid(inputBuffer, currentRow);
      }

      if (isSubmit(keyPressed) && canSubmitGuess(inputBuffer, targetWord)) {
        handleSubmit(inputBuffer, currentRow, targetWord, state);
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
