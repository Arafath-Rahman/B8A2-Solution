import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import {
  createEventSchema,
  eventIdParamSchema,
  getAllEventsQuerySchema,
  validateParams,
  validateQuery,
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

router.get(
  "/",
  validateQuery(getAllEventsQuerySchema),
  eventController.getAllEvents,
);

router.get(
  "/:id",
  validateParams(eventIdParamSchema),
  eventController.getEventById,
);

export const eventRoute = router;
