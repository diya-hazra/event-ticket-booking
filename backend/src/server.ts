import { createApp } from "./app";
import { loadConfig } from "./config";
import { openDatabase } from "./db";

const { port, databaseFile, jwtSecret } = loadConfig();
createApp({ db: openDatabase(databaseFile), jwtSecret }).listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
