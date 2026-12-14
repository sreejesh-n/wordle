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
    gameOver: false,
    grid,
    offset,
    chance: 0,
    gridData: initializeGridData(grid),
  };
};

const drawGrid = (grid, pos) => {
  const { cellSize, rows, cols, gap } = grid;

  for (let row = 0; row < rows; row++) {
    const y = pos.y + row * (cellSize + gap);

    for (let col = 0; col < cols; col++) {
      const x = pos.x + col * (cellSize + gap);
      r.DrawRectangle(x, y, cellSize, cellSize, r.WHITE);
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
  const keyPressed = r.GetKeyPressed();

  if (keyPressed) {
    if (keyPressed >= 65 && keyPressed <= 90) {
      world.inputBuffer += String.fromCharCode(keyPressed);
    }

    if (keyPressed === 257) {
      world.inputBuffer = "";
      world.chance++;
    }

    console.log(world.inputBuffer);
  }
};

const draw = (world) => {
  r.BeginDrawing();
  r.ClearBackground(r.DARKGRAY);

  drawGrid(world.grid, world.offset);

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
