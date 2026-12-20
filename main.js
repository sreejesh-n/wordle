const { setup, running, update, draw, teardown } = require("./src/render");

const loop = (world) => {
  while (running()) {
    update(world);
    draw(world);
  }
};

const main = () => {
  const world = setup();
  loop(world);
  teardown(world);
};

main();
