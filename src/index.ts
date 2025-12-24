import express from "express";
import router from "./routes/api";
import db from "./utils/database";

async function init() {
  const databaseStatus = await db();

  console.log("Database Status :", databaseStatus);

  const app = express();

  const PORT = 3000;

  app.use(express.json());

  app.use("/api", router);

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

init()