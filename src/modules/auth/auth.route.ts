import { Router } from "express";
import {
  loginUserSchema,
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

router.post(
  "/login",
  validateReqBody(loginUserSchema),
  authController.loginUser,
);

export const authRoute = router;
