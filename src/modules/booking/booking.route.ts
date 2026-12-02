import { Router } from "express";
import auth from "../../middlewares/auth.middleware";
import {
  bookEventSchema,
  idParamSchema,
  validateParams,
  validateReqBody,
} from "../../middlewares/zod.middleware";
import { USER_ROLES } from "../../utils/types";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  validateReqBody(bookEventSchema),
  auth(USER_ROLES.organizer, USER_ROLES.attendee),
  bookingController.bookEventTickets,
);

router.get(
  "/",
  auth(USER_ROLES.organizer, USER_ROLES.attendee),
  bookingController.getUserBookings,
);

router.patch(
  "/:id/cancel",
  validateParams(idParamSchema),
  auth(USER_ROLES.organizer, USER_ROLES.attendee),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
