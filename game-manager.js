const r = require("raylib");
const { calcOffset, getRandomValue } = require("./geometry");

const initializeGrid = (grid) => {
  const data = [];

  for (let row = 0; row < grid.rows; row++) {
    const rowData = [];

    for (let col = 0; col < grid.cols; col++) {
      rowData.push({ letter: "", state: "empty" });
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
  const gridData = { rows: 6, cols: 5, cellSize: 80, gap: 5 };
  const offset = {
    x: calcOffset(
      screen.width,
      gridData.cols * (gridData.cellSize + gridData.gap),
    ),
    y: calcOffset(
      screen.height,
      gridData.rows * (gridData.cellSize + gridData.gap),
    ),
  };

  return {
    screen,
    grid: { config: initializeGrid(gridData), data: gridData, offset },
    inputBuffer: [],
    targetWord: "CHESS",
    game: { isOver: false, hasPlayerWon: false, attempt: 0, maxAttempts: 6 },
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

const getFontColor = (state) => (state === "empty" ? r.BLACK : r.WHITE);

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
  const fontColor = getFontColor(state);
  const cellBgColor = getCellBgColor(state);
  const textSize = r.MeasureTextEx(font.style, letter, font.size, 0);
  const textPos = {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };

  r.DrawRectangleRounded(rec, 0.08, 360, cellBgColor);
  r.DrawTextEx(font.style, letter, textPos, font.size, 0, fontColor);
};

const drawWordGrid = (gridConfig, gridData, pos, font) => {
  const { cellSize, rows, cols, gap } = gridData;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellConfig = gridConfig[row][col];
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

const addInputToGrid = (input, gridConfig, attempt) => {
  for (const index in input) {
    gridConfig[attempt][index].letter = input[index];
  }

  return gridConfig;
};

const hasSubmitted = (key, input, targetWord) =>
  key === 257 && input.length === targetWord.length;

const getLetterFreequencies = (str = "") => {
  const freequency = {};

  for (const letter of str) {
    freequency[letter] = (freequency[letter] || 0) + 1;
  }

  return freequency;
};

const validateRow = (row, targetWord) => {
  const guessWord = row.reduce((str, cell) => str + cell.letter, "");
  const guessWordFreequency = getLetterFreequencies(guessWord);
  const targetWordFreequency = getLetterFreequencies(targetWord);

  for (let index = 0; index < row.length; index++) {
    row[index].state = "absent";

    if (guessWord[index] === targetWord[index]) {
      row[index].state = "correct";
    } else if (targetWord.includes(guessWord[index])) {
      if (
        guessWordFreequency[guessWord[index]] <=
        targetWordFreequency[guessWord[index]]
      ) {
        row[index].state = "present";
      }
    }

    guessWordFreequency[guessWord[index]] -= 1;
    console.log({
      gf: guessWordFreequency,
      tf: targetWordFreequency,
    });
  }

  return row;
};

const drawGameResult = (hasPlayerWon) => {
  //   r.DrawRectangle();
};

const isBackspace = (key) => key === 259;

const isCorrectGuess = (input, targetWord) => {
  const guess = input.reduce((str, cell) => str + cell.letter, "");

  return guess === targetWord;
};

const handleWin = (game) => {
  game.hasPlayerWon = true;
  game.isOver = true;

  drawGameResult(game.hasPlayerWon);
};

const handleLose = (game) => {
  game.isOver = true;
  drawGameResult(game.hasPlayerWon);
};

const hasReachedMaxAttempts = (game) => game.attempt === game.maxAttempts;

const handleBackspace = (input, activeRow) => {
  input.pop();
  activeRow[input.length].letter = "";
};

const handleLetter = (input, key) => input.push(toChar(key));

const handleSubmit = (input, activeRow, targetWord, game) => {
  validateRow(activeRow, targetWord);

  if (isCorrectGuess(input, targetWord)) {
    handleWin(game);
  }

  input.splice(0);
  game.attempt++;
};
const handleInput = (world, key) => {
  const { targetWord, inputBuffer, grid, game } = world;
  const activeRow = grid.config[game.attempt];

  if (isBackspace(key)) {
    handleBackspace(inputBuffer, activeRow);
  }

  if (isLetter(key) && isValidInput(inputBuffer, targetWord)) {
    handleLetter(inputBuffer, key);
    addInputToGrid(inputBuffer, grid.config, game.attempt);
  }

  if (hasSubmitted(key, inputBuffer, targetWord)) {
    handleSubmit(inputBuffer, activeRow, targetWord, game);
  }

  if (hasReachedMaxAttempts(game)) {
    handleLose(game);
  }
};

module.exports = {
  initializeGame,
  drawWordGrid,
  handleInput,
};
