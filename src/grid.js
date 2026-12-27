const r = require("raylib");
const { calcOffset } = require("./geometry");

const CELL_STATE = {
  EMPTY: "EMPTY",
  ABSENT: "ABSENT",
  PRESENT: "PRESENT",
  CORRECT: "CORRECT",
};

const getTextColor = (state, THEME) =>
  state === CELL_STATE.EMPTY
    ? THEME.board.inputText
    : THEME.board.evaluatedText;

const getCellBgColor = (state, THEME) => {
  switch (state) {
    case CELL_STATE.ABSENT:
      return THEME.board.absent;

    case CELL_STATE.PRESENT:
      return THEME.board.present;

    case CELL_STATE.CORRECT:
      return THEME.board.correct;
  }

  return THEME.board.empty;
};

const getCellBorderColor = (state, THEME) => {
  switch (state) {
    case CELL_STATE.ABSENT:
      return THEME.board.absent;

    case CELL_STATE.PRESENT:
      return THEME.board.present;

    case CELL_STATE.CORRECT:
      return THEME.board.correct;
  }

  return THEME.board.emptyBorder;
};

const createEmptyCells = (gridConfig) => {
  const grid = [];

  for (let rowIndex = 0; rowIndex < gridConfig.rows; rowIndex++) {
    const row = [];

    for (let colIndex = 0; colIndex < gridConfig.cols; colIndex++) {
      row.push({ letter: "", state: CELL_STATE.EMPTY });
    }

    grid.push(row);
  }

  return grid;
};

const calcGridOffset = (gridConfig, screen) => {
  const { rows, cols, cellSize, gap } = gridConfig;
  const gridWidth = cols * cellSize + (cols - 1) * gap;
  const gridHeight = rows * cellSize + (rows - 1) * gap;

  return {
    x: calcOffset(screen.width, gridWidth),
    y: calcOffset(screen.height, gridHeight),
  };
};

const calcCellTextOffset = (cellRec, letter, font) => {
  const { size, spacing } = font;
  const textSize = r.MeasureTextEx(font.style, letter, size.cell, spacing);

  return {
    x: cellRec.x + calcOffset(cellRec.width, textSize.x),
    y: cellRec.y + calcOffset(cellRec.height, textSize.y),
  };
};

const drawCell = (cellRec, cellConfig, stroke, font, THEME) => {
  const { letter, state } = cellConfig;
  const { style, size, spacing } = font;
  const textColor = getTextColor(state, THEME);
  const cellBgColor = getCellBgColor(state, THEME);
  const cellBorderColor = getCellBorderColor(state, THEME);
  const textOffset = calcCellTextOffset(cellRec, letter, font);

  r.DrawRectangleRec(cellRec, cellBgColor);
  r.DrawRectangleLinesEx(cellRec, stroke, cellBorderColor);
  r.DrawTextEx(style, letter, textOffset, size.cell, spacing, textColor);
};

const getCellRec = (row, col, gridOffset, gridConfig) => {
  const { cellSize, gap } = gridConfig;
  const spacing = cellSize + gap;

  return {
    x: gridOffset.x + col * spacing,
    y: gridOffset.y + row * spacing,
    width: cellSize,
    height: cellSize,
  };
};

const drawGrid = (cells, config, offset, font, THEME) => {
  for (let row = 0; row < config.rows; row++) {
    for (let col = 0; col < config.cols; col++) {
      const cellConfig = cells[row][col];
      const rec = getCellRec(row, col, offset, config);

      drawCell(rec, cellConfig, config.stroke, font, THEME);
    }
  }
};

const getRow = (cells, row) => cells[row] ?? [];

const getActiveColumn = (activeRow) =>
  activeRow.filter((cell) => cell.letter !== "").length - 1;

const drawCurrentLetterBorder = (cells, gridConfig, gridOffset, row, THEME) => {
  const activeRowElements = getRow(cells, row);
  const activeCol = getActiveColumn(activeRowElements);

  if (activeCol < 0) {
    return;
  }

  const rec = getCellRec(row, activeCol, gridOffset, gridConfig);

  r.DrawRectangleLinesEx(rec, gridConfig.stroke, THEME.board.highlight);
};

const isStateCorrect = (state) => state === CELL_STATE.CORRECT;

const markCorrectLetters = (row, targetWord) =>
  row.forEach((cell, index) => {
    cell.state =
      cell.letter === targetWord[index] ? CELL_STATE.CORRECT : cell.state;
  });

const getRemainingLetters = (row, targetWord) =>
  row.reduce((frequencyMap, cell, index) => {
    if (!isStateCorrect(cell.state)) {
      const letter = targetWord[index];

      frequencyMap[letter] = (frequencyMap[letter] || 0) + 1;
    }

    return frequencyMap;
  }, {});

const isLetterPresent = (cell, frequencyMap) =>
  !isStateCorrect(cell.state) && frequencyMap[cell.letter] > 0;

const markMisplacedLetters = (row, targetWord) => {
  const frequencyMap = getRemainingLetters(row, targetWord);

  row.forEach((cell) => {
    if (isLetterPresent(cell, frequencyMap)) {
      cell.state = CELL_STATE.PRESENT;
      frequencyMap[cell.letter]--;
    }
  });
};

const markAbsentLetters = (row) =>
  row.forEach((cell) => {
    cell.state =
      cell.state === CELL_STATE.EMPTY ? CELL_STATE.ABSENT : cell.state;
  });

const findEmptyCell = (row) => {
  for (const cell of row) {
    if (cell.letter === "") {
      return cell;
    }
  }

  return null;
};

const createGrid = (screen, gameState, font) => {
  const minScreenSize = Math.min(screen.height, screen.width);
  const config = {
    rows: 6,
    cols: 5,
    cellSize: minScreenSize * 0.11,
    gap: 8,
    stroke: 3,
  };
  const cells = createEmptyCells(config);
  const offset = calcGridOffset(config, screen);

  return {
    draw: function (THEME) {
      drawGrid(cells, config, offset, font, THEME);
      drawCurrentLetterBorder(cells, config, offset, gameState.attempt, THEME);
    },
    addLetter: function (letter) {
      const activeRow = cells[gameState.attempt];
      const emptyCell = findEmptyCell(activeRow);

      if (emptyCell) {
        emptyCell.letter = letter;
      }
    },
    clearLetter: function () {
      const activeRow = cells[gameState.attempt];
      const activeCell = getActiveColumn(activeRow);

      if (activeCell < 0) {
        return;
      }

      activeRow[activeCell].letter = "";
    },
    validateWord: function (targetWord) {
      const activeRow = cells[gameState.attempt];

      markCorrectLetters(activeRow, targetWord);
      markMisplacedLetters(activeRow, targetWord);
      markAbsentLetters(activeRow);
    },
    getCurrentGuess: function () {
      const activeRow = cells[gameState.attempt];

      return activeRow.map((cell) => cell.letter).join("");
    },
  };
};

module.exports = { createGrid };
