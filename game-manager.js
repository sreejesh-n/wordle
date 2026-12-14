const r = require("raylib");

const initializeGridData = (grid) => {
  const data = [];

  for (let row = 0; row < grid.rows; row++) {
    const rowData = [];

    for (let col = 0; col < grid.cols; col++) {
      rowData.push({ letter: "", bg: r.WHITE, fontColor: r.BLACK });
    }

    data.push(rowData);
  }

  return data;
};

const getRandomValue = (min, max) => min + Math.random() * (max - min);

const getRandomWord = () => {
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
  const grid = { rows: 6, cols: 5, cellSize: 80, gap: 8 };
  const offset = {
    x: (screen.width - grid.cols * (grid.cellSize + grid.gap)) / 2,
    y: (screen.height - grid.rows * (grid.cellSize + grid.gap)) / 2,
  };

  return {
    screen,
    grid,
    gridData: initializeGridData(grid),
    inputBuffer: "",
    targetWord: getRandomWord(),
    isGameOver: false,
    hasPlayerWon: false,
    attempt: 0,
    maxAttempts: 6,
    offset,
  };
};

const drawWordGrid = (gameGrid, gridConfig, pos) => {
  const { cellSize, rows, cols, gap } = gridConfig;

  for (let row = 0; row < rows; row++) {
    const y = pos.y + row * (cellSize + gap);

    for (let col = 0; col < cols; col++) {
      const x = pos.x + col * (cellSize + gap);
      const cell = gameGrid[row][col];

      r.DrawRectangle(x, y, cellSize, cellSize, cell.bg);
      r.DrawText(cell.letter, x + 10, y, 80, cell.fontColor);
    }
  }
};

const isLetter = (key) => key >= 65 && key <= 90;
const isValidInput = (input, targetWord) => input.length < targetWord.length;
const toChar = (key) => String.fromCharCode(key);

const addInputToGuess = (input, gridData, attempt) => {
  for (const index in input) {
    gridData[attempt][index].letter = input[index];
  }

  return gridData;
};

const hasSubmitted = (key, input, targetWord) =>
  key === 257 && input.length === targetWord.length;

const validateCellColor = (cell, targetWord, index) => {
  if (cell.letter === targetWord[index]) {
    return { ...cell, bg: r.GREEN, fontColor: r.WHITE };
  }

  if (targetWord.includes(cell.letter)) {
    return { ...cell, bg: r.ORANGE, fontColor: r.WHITE };
  }

  return { ...cell, bg: r.DARKGRAY, fontColor: r.WHITE };
};

const drawGameResult = (hasPlayerWon) => {
  r.DrawRectangle();
};

const handleInput = (world, key) => {
  const { targetWord, attempt } = world;

  if (isLetter(key)) {
    const letter = isValidInput(world.inputBuffer, targetWord)
      ? toChar(key)
      : "";

    world.inputBuffer += letter;
  }

  world.gridData = addInputToGuess(world.inputBuffer, world.gridData, attempt);

  if (hasSubmitted(key, world.inputBuffer, targetWord)) {
    for (let index = 0; index < world.targetWord.length; index++) {
      const cell = world.gridData[world.attempt][index];

      world.gridData[world.attempt][index] = validateCellColor(
        cell,
        targetWord,
        index,
      );
    }

    if (world.inputBuffer === targetWord) {
      world.hasPlayerWon = true;
      world.isGameOver = true;
      drawGameResult(world.hasPlayerWon);
    }

    world.inputBuffer = "";
    world.attempt++;
  }
};

module.exports = {
  initializeGame,
  drawWordGrid,
  handleInput,
};
