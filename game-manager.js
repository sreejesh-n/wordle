const r = require("raylib");
const { calcOffset, getRandomValue } = require("./geometry");

const createEmptyGrid = (gridConfig) => {
  const gridRows = [];

  for (let row = 0; row < gridConfig.rows; row++) {
    const rowCells = [];

    for (let col = 0; col < gridConfig.cols; col++) {
      rowCells.push({ letter: "", state: "empty" });
    }

    gridRows.push(rowCells);
  }

  return gridRows;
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

const initializeGame = (screen) => {
  const gameFontStyle = r.LoadFontEx(
    "/Users/sreejeshn/workspace/wordle/assets/fonts/LibreFranklin-Bold.ttf",
    160,
    0,
    0,
  );
  const gridConfig = { rows: 6, cols: 5, cellSize: 80, gap: 5 };
  const offset = {
    x: calcOffset(
      screen.width,
      gridConfig.cols * (gridConfig.cellSize + gridConfig.gap),
    ),
    y: calcOffset(
      screen.height,
      gridConfig.rows * (gridConfig.cellSize + gridConfig.gap),
    ),
  };

  return {
    screen,
    grid: { cells: createEmptyGrid(gridConfig), config: gridConfig, offset },
    inputBuffer: [],
    targetWord: "CHESS",
    game: { isOver: false, hasPlayerWon: false, attempt: 0, maxAttempts: 6 },
    font: {
      style: gameFontStyle,
      size: 60,
    },
  };
};

const getTextColor = (state) => (state === "empty" ? r.BLACK : r.WHITE);

const getCellBgColor = (state) => {
  switch (state) {
    case "absent":
      return r.DARKGRAY;
    case "present":
      return r.ORANGE;
    case "correct":
      return r.GREEN;
  }

  return r.WHITE;
};

const drawCell = (rec, cellConfig, font) => {
  const { letter, state } = cellConfig;
  const textColor = getTextColor(state);
  const cellBgColor = getCellBgColor(state);
  const textSize = r.MeasureTextEx(font.style, letter, font.size, 0);
  const textPos = {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };

  r.DrawRectangleRounded(rec, 0.08, 360, cellBgColor);
  r.DrawTextEx(font.style, letter, textPos, font.size, 0, textColor);
};

const drawWordGrid = (gridCells, gridConfig, pos, font) => {
  const { cellSize, rows, cols, gap } = gridConfig;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellConfig = gridCells[row][col];
      const rec = {
        x: pos.x + col * (cellSize + gap),
        y: pos.y + row * (cellSize + gap),
        width: cellSize,
        height: cellSize,
      };

      drawCell(rec, cellConfig, font);
    }
  }
};

const toChar = (key) => String.fromCharCode(key);

const isBackspace = (key) => key === 259;

const handleBackspace = (input, currentRow) => {
  const lastIndex = input.length - 1;

  if (lastIndex < 0) {
    return;
  }

  input.pop();
  currentRow[lastIndex].letter = "";
};

const isLetter = (key) => key >= 65 && key <= 90;

const handleLetter = (input, key) => input.push(toChar(key));

const canAcceptLetter = (input, targetWord) => input.length < targetWord.length;

const isSubmit = (key) => key === 257;

const canSubmitGuess = (input, targetWord) =>
  input.length === targetWord.length;

const hasReachedMaxAttempts = (game) => game.attempt >= game.maxAttempts;

const addInputToGrid = (input, gridCells, attempt) => {
  input.forEach((letter, index) => (gridCells[attempt][index].letter = letter));
};

const markCorrectOnes = (row, targetWord, frequencyMap) => {
  for (let i = 0; i < row.length; i++) {
    const cell = row[i];

    if (cell.letter === targetWord[i]) {
      cell.state = "correct";
    } else {
      frequencyMap[targetWord[i]] = (frequencyMap[targetWord[i]] || 0) + 1;
    }
  }
};

const isLetterPresent = (cell, frequencyMap) =>
  cell.state !== "correct" && frequencyMap[cell.letter] > 0;

const markMispelledOnes = (row, frequencyMap) => {
  for (let i = 0; i < row.length; i++) {
    const cell = row[i];

    if (isLetterPresent(cell, frequencyMap)) {
      cell.state = "present";
      frequencyMap[cell.letter]--;
    }
  }
};

const markAbsentOnes = (row) => row.forEach((cell) => (cell.state = "absent"));

const validateRow = (row, targetWord) => {
  const remainingLetters = {};

  markAbsentOnes(row);

  markCorrectOnes(row, targetWord, remainingLetters);

  markMispelledOnes(row, remainingLetters);
};

const drawGameResult = (hasPlayerWon, screen) => {
  const bgColor = { r: 0, g: 0, b: 0, a: 120 };
  const messageBoxSize = { width: 400, height: 400 };
  const messageBoxPos = {
    x: calcOffset(screen.width, messageBoxSize.width),
    y: calcOffset(screen.height, messageBoxSize.height),
  };

  r.DrawRectangle(0, 0, screen.width, screen.height, bgColor);
  r.DrawRectangle(
    messageBoxPos.x,
    messageBoxPos.y,
    messageBoxSize.width,
    messageBoxSize.height,
    r.WHITE,
  );
};

const isWinningGuess = (input, targetWord) => {
  const guess = input.join("");

  return guess === targetWord;
};

const endGameWithWin = (game) => {
  game.hasPlayerWon = true;
  game.isOver = true;
};

const endGameWithLoss = (game) => {
  game.isOver = true;
};

const handleSubmit = (input, currentRow, targetWord, game) => {
  validateRow(currentRow, targetWord);

  if (isWinningGuess(input, targetWord)) {
    endGameWithWin(game);
  }

  input.splice(0);
  game.attempt++;
};

const handleKeyPress = (world, key) => {
  const { targetWord, inputBuffer, grid, game } = world;
  const currentRow = grid.cells[game.attempt];

  if (isBackspace(key)) {
    handleBackspace(inputBuffer, currentRow);
  }

  if (isLetter(key) && canAcceptLetter(inputBuffer, targetWord)) {
    handleLetter(inputBuffer, key);
    addInputToGrid(inputBuffer, grid.cells, game.attempt);
  }

  if (isSubmit(key) && canSubmitGuess(inputBuffer, targetWord)) {
    handleSubmit(inputBuffer, currentRow, targetWord, game);
  }

  if (hasReachedMaxAttempts(game)) {
    endGameWithLoss(game);
  }
};

module.exports = {
  initializeGame,
  drawWordGrid,
  handleKeyPress,
  drawGameResult,
};
