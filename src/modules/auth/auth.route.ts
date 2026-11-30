import { Router } from "express";
import {
  registerUserSchema,
  validateReqBody,
} from "../../middlewares/zod.middleware";
import { authController } from "./auth.controller";

const router = Router();

router.post(
  "/signup",
  validateReqBody(registerUserSchema),
  authController.registerUser,
);

router.post("/login");

export const authRoute = router;
