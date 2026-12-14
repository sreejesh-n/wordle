const r = require("raylib");
const { calcOffset, getRandomValue } = require("./geometry");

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
  const grid = { rows: 6, cols: 5, cellSize: 80, gap: 6 };
  const offset = {
    x: calcOffset(screen.width, grid.cols * (grid.cellSize + grid.gap)),
    y: calcOffset(screen.height, grid.rows * (grid.cellSize + grid.gap)),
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
    font: {
      style: r.LoadFontEx(
        "/Users/sreejeshn/workspace/wordle/assets/fonts/LibreFranklin-Bold.ttf",
        160,
        0,
        0,
      ),
      size: 60,
    },
  };
};

const drawCell = (rec, cellConfig, font) => {
  const { letter, fontColor, bg } = cellConfig;

  const textSize = r.MeasureTextEx(font.style, letter, font.size, 0);
  const textPos = {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };

  r.DrawRectangleRounded(rec, 0.08, 360, bg);
  r.DrawTextEx(font.style, letter, textPos, font.size, 0, fontColor);
};

const drawWordGrid = (gameGrid, gridConfig, pos, font) => {
  const { cellSize, rows, cols, gap } = gridConfig;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellConfig = gameGrid[row][col];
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
  //   r.DrawRectangle();
};

const isBackSpace = (key) => key === 259;

const handleInput = (world, key) => {
  const { targetWord, attempt } = world;
  const activeRow = world.gridData[world.attempt];

  if (isBackSpace(key)) {
    const lastIndex = world.inputBuffer.length - 1;

    if (lastIndex < 0) {
      return;
    }

    world.inputBuffer = world.inputBuffer.slice(0, lastIndex);
    activeRow[lastIndex].letter = "";
  }

  if (isLetter(key)) {
    const letter = isValidInput(world.inputBuffer, targetWord)
      ? toChar(key)
      : "";

    world.inputBuffer += letter;
  }

  world.gridData = addInputToGuess(world.inputBuffer, world.gridData, attempt);

  if (hasSubmitted(key, world.inputBuffer, targetWord)) {
    for (let index = 0; index < world.targetWord.length; index++) {
      const cell = activeRow[index];

      activeRow[index] = validateCellColor(cell, targetWord, index);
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
