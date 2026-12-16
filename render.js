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
  if (world.game.isOver) {
    if (r.IsKeyPressed(r.KEY_N)) {
      const newGame = gm.initializeGame(world.screen);
      for (const property in newGame) {
        world[property] = newGame[property];
      }
    }
    return;
  }

  const keyPressed = r.GetKeyPressed();

  if (keyPressed) {
    gm.handleKeyPress(world, keyPressed);
  }
};

const draw = (world) => {
  r.BeginDrawing();
  r.ClearBackground(r.LIGHTGRAY);

  const { grid, font, game, screen, targetWord } = world;

  gm.drawWordGrid(grid.cells, grid.config, grid.offset, font);

  if (game.isOver) {
    gm.drawGameResult(game.hasPlayerWon, targetWord, screen);
  }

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
