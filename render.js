const r = require("raylib");
const gm = require("./game-manager");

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

  const game = gm.initializeGame(screen);

  return game;
};

const update = (world) => {
  if (world.isGameOver) {
    return;
  }

  const keyPressed = r.GetKeyPressed();

  if (keyPressed) {
    gm.handleInput(world, keyPressed);

    if (world.attempt === world.maxAttempts) {
      world.isGameOver = true;
    }
  }
};

const draw = (world) => {
  r.BeginDrawing();
  r.ClearBackground(r.LIGHTGRAY);

  const { gridData, grid, offset, font } = world;

  gm.drawWordGrid(gridData, grid, offset, font);

  r.EndDrawing();
};

const teardown = (world) => {
  r.UnloadFont(world.font.style);
  r.CloseWindow();
};

module.exports = {
  running,
  setup,
  update,
  draw,
  teardown,
};
