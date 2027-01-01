const r = require("raylib");
const { createGame } = require("./game-manager");
const { getScreenConfig } = require("../lib/geometry");

const running = () => !r.WindowShouldClose();

const setup = () => {
  const screen = getScreenConfig({ width: 800, height: 900 });
  const title = "Wordle";
  const FPS = 60;

  r.SetTraceLogLevel(r.LOG_NONE);
  r.InitWindow(screen.width, screen.height, title);
  r.SetTargetFPS(FPS);

  const game = createGame(screen);

  return game;
};

const update = (game) => {
  const keyPressed = r.GetKeyPressed();
  const dt = r.GetFrameTime();

  game.update(keyPressed, dt);
};

const draw = (game) => {
  r.BeginDrawing();
  const THEME = game.getTheme();
  r.ClearBackground(THEME.general.background);

  game.draw();

  r.EndDrawing();
};

const teardown = (game) => {
  game.unloadFont();
  r.CloseWindow();
};

module.exports = {
  running,
  setup,
  update,
  draw,
  teardown,
};
