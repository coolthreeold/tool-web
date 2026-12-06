import { unmountGlobalLoading } from "./plugins/loading.ts";

const init = async () => {
  const { bootstrap } = await import("./bootstrap.ts");

  await bootstrap();
  setTimeout(() => {
    unmountGlobalLoading();
  }, 2000);
};

init();
