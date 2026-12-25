const r = require("raylib");
const { calcOffset } = require("./geometry");

const CELL_STATE = {
  EMPTY: "empty",
  ABSENT: "absent",
  PRESENT: "present",
  CORRECT: "correct",
};

const getTextColor = (state) =>
  state === CELL_STATE.EMPTY ? r.BLACK : r.WHITE;

const getCellBgColor = (state) => {
  switch (state) {
    case CELL_STATE.ABSENT:
      return r.DARKGRAY;

    case CELL_STATE.PRESENT:
      return r.ORANGE;

    case CELL_STATE.CORRECT:
      return r.GREEN;
  }

  return r.WHITE;
};

const createEmptyCells = (gridConfig) => {
  const gridRows = [];

  for (let row = 0; row < gridConfig.rows; row++) {
    const rowCells = [];

    for (let col = 0; col < gridConfig.cols; col++) {
      rowCells.push({ letter: "", state: CELL_STATE.EMPTY });
    }

    gridRows.push(rowCells);
  }

  return gridRows;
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

const drawCell = (cell, config, font) => {
  const { letter, state } = config;
  const textColor = getTextColor(state);
  const cellBgColor = getCellBgColor(state);
  const textSize = r.MeasureTextEx(font, letter, 60, 0);
  const textPos = {
    x: cell.x + calcOffset(cell.width, textSize.x),
    y: cell.y + calcOffset(cell.height, textSize.y),
  };

  r.DrawRectangleRounded(cell, 0.08, 360, cellBgColor);
  r.DrawTextEx(font, letter, textPos, 60, 0, textColor);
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

const drawGrid = (cells, config, offset, font) => {
  for (let row = 0; row < config.rows; row++) {
    for (let col = 0; col < config.cols; col++) {
      const cellConfig = cells[row][col];
      const rec = getCellRec(row, col, offset, config);

      drawCell(rec, cellConfig, font);
    }
  }
};

const getRow = (cells, row) => cells[row] ?? [];

const getActiveColumn = (activeRow) =>
  activeRow.filter((cell) => cell.letter !== "").length - 1;

const drawCurrentLetterBorder = (cells, gridConfig, gridOffset, row) => {
  const activeRowElements = getRow(cells, row);
  const activeCol = getActiveColumn(activeRowElements);

  if (activeCol < 0) {
    return;
  }

  const rec = getCellRec(row, activeCol, gridOffset, gridConfig);

  r.DrawRectangleRoundedLines(rec, 0.08, 360, 3, r.BLACK);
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

const markAbsentLetters = (row) =>
  row.forEach((cell) => {
    cell.state =
      cell.state === CELL_STATE.EMPTY ? CELL_STATE.ABSENT : cell.state;
  });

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

const createGrid = (screen, gameState, font) => {
  const minScreenSize = Math.min(screen.height, screen.width);
  const gridConfig = {
    rows: 6,
    cols: 5,
    cellSize: minScreenSize * 0.11,
    gap: 5,
  };
  const cells = createEmptyCells(gridConfig);
  const gridOffset = calcGridOffset(gridConfig, screen);

  return {
    draw: function () {
      drawGrid(cells, gridConfig, gridOffset, font);
      drawCurrentLetterBorder(cells, gridConfig, gridOffset, gameState.attempt);
    },
    setRowWord: function (word) {
      for (const index in word) {
        const cell = cells[gameState.attempt][index];

        cell.letter = word[index];
      }
    },
    clearCell: function () {
      const activeRow = cells[gameState.attempt];
      const activeCol = getActiveColumn(activeRow);

      if (activeCol < 0) {
        return;
      }

      activeRow[activeCol].letter = "";
    },
    validateWord: function (targetWord) {
      const activeRow = cells[gameState.attempt];

      markCorrectLetters(activeRow, targetWord);
      markMisplacedLetters(activeRow, targetWord);
      markAbsentLetters(activeRow);
    },
  };
};

module.exports = { createGrid };
