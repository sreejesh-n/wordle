const r = require("raylib");
const { calcOffset } = require("./geometry");

const CELL_STATE = {
  empty: "empty",
  absent: "absent",
  present: "present",
  correct: "correct",
};

const getTextColor = (state) =>
  state === CELL_STATE.empty ? r.BLACK : r.WHITE;

const getCellBgColor = (state) => {
  switch (state) {
    case CELL_STATE.absent:
      return r.DARKGRAY;

    case CELL_STATE.present:
      return r.ORANGE;

    case CELL_STATE.correct:
      return r.GREEN;
  }

  return r.WHITE;
};

const createEmptyCells = (gridConfig) => {
  const gridRows = [];

  for (let row = 0; row < gridConfig.rows; row++) {
    const rowCells = [];

    for (let col = 0; col < gridConfig.cols; col++) {
      rowCells.push({ letter: "", state: CELL_STATE.empty });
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

const drawGrid = (cells, config, pos, font) => {
  const { cellSize, rows, cols, gap } = config;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellConfig = cells[row][col];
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

const getActiveColumnIndex = (activeRow) =>
  activeRow.reduce((str, cell) => str + cell.letter, "").length - 1;

const drawCurrentLetterBorder = (cells, gridConfig, gridPos, attempt) => {
  const activeRow = cells[attempt];
  const activeColIndex = getActiveColumnIndex(activeRow);
  console.log(attempt);

  if (activeColIndex < 0) {
    return;
  }

  const rec = {
    x: gridPos.x + activeColIndex * (gridConfig.cellSize + gridConfig.gap),
    y: gridPos.y + attempt * (gridConfig.cellSize + gridConfig.gap),
    width: gridConfig.cellSize,
    height: gridConfig.cellSize,
  };

  r.DrawRectangleRoundedLines(rec, 0.08, 360, 3, r.BLACK);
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
    getRow: function (row) {
      return cells[row] === undefined ? [] : cells[row];
    },
  };
};

module.exports = { createGrid };
