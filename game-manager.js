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

const getFontStyle = () =>
  r.LoadFontEx(
    "/Users/sreejeshn/workspace/wordle/assets/fonts/LibreFranklin-Bold.ttf",
    160,
    0,
    0,
  );

const calcGridOffset = (gridConfig, screen) => {
  const { rows, cols, cellSize, gap } = gridConfig;
  const gridWidth = cols * cellSize + (cols - 1) * gap;
  const gridHeight = rows * cellSize + (rows - 1) * gap;

  return {
    x: calcOffset(screen.width, gridWidth),
    y: calcOffset(screen.height, gridHeight),
  };
};

const initializeGame = (screen) => {
  const gridConfig = { rows: 6, cols: 5, cellSize: 80, gap: 5 };

  return {
    screen,
    grid: {
      cells: createEmptyGrid(gridConfig),
      config: gridConfig,
      offset: calcGridOffset(gridConfig, screen),
    },
    inputBuffer: [],
    targetWord: selectRandomWord(),
    game: { isOver: false, hasPlayerWon: false, attempt: 0, maxAttempts: 6 },
    font: {
      style: getFontStyle(),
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

const drawCurrentLetterBorder = (row, col, grid) => {
  if (col < 0) {
    return;
  }

  const { offset, config } = grid;
  const rec = {
    x: offset.x + col * (config.cellSize + config.gap),
    y: offset.y + row * (config.cellSize + config.gap),
    width: config.cellSize,
    height: config.cellSize,
  };

  r.DrawRectangleRoundedLines(rec, 0.08, 360, 3, r.BLACK);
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

const hasReachedMaxAttempts = (game) => game.attempt >= game.maxAttempts;

const addInputToGrid = (input, currentRow) =>
  input.forEach((letter, index) => (currentRow[index].letter = letter));

const markCorrectLetters = (row, targetWord) =>
  row.forEach(
    (cell, index) =>
      (cell.state = cell.letter === targetWord[index] ? "correct" : cell.state),
  );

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
  row.forEach(
    (cell) => (cell.state = cell.state === "empty" ? "absent" : cell.state),
  );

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

const handleKeyPress = (world, keyPressed) => {
  const { targetWord, inputBuffer, grid, game } = world;
  const currentRow = grid.cells[game.attempt];

  if (isBackspace(keyPressed)) {
    handleBackspace(inputBuffer, currentRow);
  }

  if (isLetter(keyPressed) && canAcceptLetter(inputBuffer, targetWord)) {
    handleLetter(inputBuffer, keyPressed);
    addInputToGrid(inputBuffer, currentRow);
  }

  if (isSubmit(keyPressed) && canSubmitGuess(inputBuffer, targetWord)) {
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
  drawCurrentLetterBorder,
};
