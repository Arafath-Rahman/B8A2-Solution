import cors from "cors";
import express, { Application } from "express";
import { globalErrorHandler } from "./middlewares/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

const corsOptions = {
  origin: "http://localhost:3000",
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use(globalErrorHandler);

export default app;
