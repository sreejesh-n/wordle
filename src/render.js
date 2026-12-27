const r = require("raylib");
const { createGame } = require("./game-manager");
const { getTheme } = require("../assets/pallette");

const running = () => {
  return !r.WindowShouldClose();
};

const setup = () => {
  const screen = { width: 800, height: 900 };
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
  const THEME = getTheme();
  r.ClearBackground(THEME.general.background);

  game.draw(THEME);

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
