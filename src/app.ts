import express, { Application, Request, Response } from "express";
import { globalErrorHandler } from "./middlewares/error.middleware";
import { authRoute } from "./modules/auth/auth.route";
import { bookingRoute } from "./modules/booking/booking.route";
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

app.use(express.json());
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.send({
    success: true,
    message: "This is root. API is up & running...",
  });
});

app.use(globalErrorHandler);

export default app;
