const r = require("raylib");
const { createGame } = require("./game-manager");

const running = () => {
  return !r.WindowShouldClose();
};

const setup = () => {
  const screen = { width: 720, height: 900 };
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

  game.update(keyPressed);
};

const draw = (game) => {
  r.BeginDrawing();
  r.ClearBackground(r.LIGHTGRAY);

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
