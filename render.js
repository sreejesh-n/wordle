const r = require("raylib");

const running = () => {
  return !r.WindowShouldClose();
};

const setup = () => {
  const screen = { width: 1280, height: 720 };
  const title = "Wordle";
  const FPS = 60;

  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(screen.width, screen.height, title);
  r.SetTargetFPS(FPS);

  const grid = { rows: 6, cols: 5, cellSize: 80, gap: 8 };
  const offset = {
    x: (screen.width - grid.cols * (grid.cellSize + grid.gap)) / 2,
    y: (screen.height - grid.rows * (grid.cellSize + grid.gap)) / 2,
  };

  return {
    screen,
    inputBuffer: "",
    result: "GAMER",
    isGameOver: false,
    grid,
    offset,
    chance: 0,
    gridData: initializeGridData(grid),
  };
};

const drawDataOnGrid = (data, grid, pos) => {
  const { cellSize, rows, cols, gap } = grid;

  for (let row = 0; row < rows; row++) {
    const y = pos.y + row * (cellSize + gap);

    for (let col = 0; col < cols; col++) {
      const x = pos.x + col * (cellSize + gap);
      const currentCell = data[row][col];

      r.DrawRectangle(x, y, cellSize, cellSize, currentCell.bg);
      r.DrawText(currentCell.letter, x + 10, y, 80, currentCell.fontColor);
    }
  }
};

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

const update = (world) => {
  if (world.isGameOver) {
    return;
  }

  const keyPressed = r.GetKeyPressed();

  if (keyPressed) {
    if (keyPressed >= 65 && keyPressed <= 90) {
      if (world.inputBuffer.length < world.result.length) {
        world.inputBuffer += String.fromCharCode(keyPressed);
      }
    }

    for (const index in world.inputBuffer) {
      world.gridData[world.chance][index].letter = world.inputBuffer[index];
    }

    if (
      keyPressed === 257 &&
      world.inputBuffer.length === world.result.length
    ) {
      for (const index in world.result) {
        if (
          world.gridData[world.chance][index].letter === world.result[index]
        ) {
          world.gridData[world.chance][index].bg = r.GREEN;
          world.gridData[world.chance][index].fontColor = r.WHITE;
        } else if (
          world.result.includes(world.gridData[world.chance][index].letter)
        ) {
          world.gridData[world.chance][index].bg = r.ORANGE;
          world.gridData[world.chance][index].fontColor = r.WHITE;
        } else if (
          !world.result.includes(world.gridData[world.chance][index].letter)
        ) {
          world.gridData[world.chance][index].bg = r.DARKGRAY;
          world.gridData[world.chance][index].fontColor = r.WHITE;
        }
      }
      world.inputBuffer = "";
      world.chance++;
    }

    if (world.chance === 6) {
      world.isGameOver = true;
    }
  }
};

const draw = (world) => {
  r.BeginDrawing();
  r.ClearBackground(r.LIGHTGRAY);

  drawDataOnGrid(world.gridData, world.grid, world.offset);

  r.EndDrawing();
};

const teardown = () => {
  r.CloseWindow();
};

module.exports = {
  running,
  setup,
  update,
  draw,
  teardown,
};
