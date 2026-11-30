import app from "./app";
import config from "./config";
import { initDB } from "./config/db";

const main = async () => {
  initDB();
  app.listen(config.port, () => {
    console.log("EventHive is listening on Port: " + config.port);
  });
};

main();
