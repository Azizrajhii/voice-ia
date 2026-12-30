// Vercel serverless entry: the same Express routes as server.js, without app.listen().
import express from "express";
import cors from "cors";
import routes from "../routes/index.js";
import { connectDatabase } from "../config/db.js";

const app = express();
app.use(cors());
app.use(express.json());

let ready;
app.use(async (_req, _res, next) => {
  try {
    ready ??= connectDatabase();
    if (!(await ready)) ready = undefined; // retry on the next request if the database was down
    next();
  } catch (err) {
    ready = undefined;
    next(err);
  }
});
app.use("/api", routes);

export default app;
