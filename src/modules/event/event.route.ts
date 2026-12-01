import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import {
  createEventSchema,
  validateReqBody,
} from "../../middlewares/zod.middleware";
import { USER_ROLES } from "../../utils/types";
import { eventController } from "./event.controller";

const router = Router();

router.post(
  "/",
  validateReqBody(createEventSchema),
  auth(USER_ROLES.organizer),
  eventController.createEvent,
);

export const eventRoute = router;
