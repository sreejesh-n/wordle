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

const calcGridPosition = (gridConfig, screen) => {
  const { rows, cols, cellSize, gap } = gridConfig;
  const gridWidth = cols * cellSize + (cols - 1) * gap;
  const gridHeight = rows * cellSize + (rows - 1) * gap;

  return {
    x: calcOffset(screen.width, gridWidth),
    y: calcOffset(screen.height, gridHeight),
  };
};

const drawCell = (rec, config, font) => {
  const { letter, state } = config;
  const textColor = getTextColor(state);
  const cellBgColor = getCellBgColor(state);
  const textSize = r.MeasureTextEx(font, letter, 60, 0);
  const textPos = {
    x: rec.x + calcOffset(rec.width, textSize.x),
    y: rec.y + calcOffset(rec.height, textSize.y),
  };

  r.DrawRectangleRounded(rec, 0.08, 360, cellBgColor);
  r.DrawTextEx(font, letter, textPos, 60, 0, textColor);
};

const getCellRect = (row, col, gridPos, gridConfig) => {
  const { cellSize, gap } = gridConfig;
  const spacing = cellSize + gap;

  return {
    x: gridPos.x + col * spacing,
    y: gridPos.y + row * spacing,
    width: cellSize,
    height: cellSize,
  };
};

const drawGrid = (cells, config, pos, font) => {
  for (let row = 0; row < config.rows; row++) {
    for (let col = 0; col < config.cols; col++) {
      const cellConfig = cells[row][col];
      const rec = getCellRect(row, col, pos, config);

      drawCell(rec, cellConfig, font);
    }
  }
};

const getRow = (cells, row) => cells[row] ?? [];

const getActiveColumn = (activeRow) =>
  activeRow.filter((cell) => cell.letter !== "").length - 1;

const drawCurrentLetterBorder = (cells, gridConfig, gridPos, row) => {
  const activeRowElements = getRow(cells, row);
  const activeCol = getActiveColumn(activeRowElements);

  if (activeCol < 0) {
    return;
  }

  const rec = getCellRect(row, activeCol, gridPos, gridConfig);

  r.DrawRectangleRoundedLines(rec, 0.08, 360, 3, r.BLACK);
};

const markCorrectLetters = (row, targetWord) =>
  row.forEach((cell, index) => {
    cell.state = cell.letter === targetWord[index] ? "correct" : cell.state;
  });

const getRemainingLetters = (row, targetWord) =>
  row.reduce((frequencyMap, cell, index) => {
    if (cell.state !== "correct") {
      const letter = targetWord[index];

      frequencyMap[letter] = (frequencyMap[letter] || 0) + 1;
    }

    return frequencyMap;
  }, {});

const markAbsentLetters = (row) =>
  row.forEach((cell) => {
    cell.state = cell.state === "empty" ? "absent" : cell.state;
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

const createGrid = (screen, gameState, font) => {
  const gridConfig = { rows: 6, cols: 5, cellSize: 80, gap: 5 };
  const cells = createEmptyCells(gridConfig);
  const gridPos = calcGridPosition(gridConfig, screen);

  return {
    draw: function () {
      drawGrid(cells, gridConfig, gridPos, font);
      drawCurrentLetterBorder(cells, gridConfig, gridPos, gameState.attempt);
    },
    setRowWord: function (word) {
      word.forEach((letter, index) => {
        const cell = cells[gameState.attempt][index];

        cell.letter = letter;
      });
    },
    clearCell: function () {
      const activeRow = cells[gameState.attempt];
      const activeCol = getActiveColumn(activeRow);

      if (activeCol < 0) {
        return;
      }

      activeRow[activeCol].letter = "";
    },
    validateRow: function (targetWord) {
      const activeRow = cells[gameState.attempt];

      markCorrectLetters(activeRow, targetWord);
      markMisplacedLetters(activeRow, targetWord);
      markAbsentLetters(activeRow);
    },
  };
};

module.exports = { createGrid };
