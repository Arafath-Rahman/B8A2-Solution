import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import {
  createEventSchema,
  getAllEventsQuerySchema,
  idParamSchema,
  updateEventSchema,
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

router.get("/:id", validateParams(idParamSchema), eventController.getEventById);

router.patch(
  "/:id",
  validateParams(idParamSchema),
  validateReqBody(updateEventSchema),
  auth(USER_ROLES.organizer),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  validateParams(idParamSchema),
  auth(USER_ROLES.organizer),
  eventController.deleteEvent,
);

export const eventRoute = router;
