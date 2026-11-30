import { NextFunction, Request, Response } from "express";
import {
  LoginUserInput,
  RegisterUserInput,
} from "../../middlewares/zod.middleware";
import { authService } from "./auth.service";

const registerUser = async (
  req: Request<{}, {}, RegisterUserInput>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email } = req.body;
    const user = await authService.getSingleUserByEmail(email);
    if (user.rowCount === 1) {
      res.status(409).json({
        success: false,
        message: "email already registered",
      });
    } else {
      const result = await authService.registerUserIntoDB(req.body);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: result.rows[0],
      });
    }
  } catch (error) {
    next(error);
  }
};

const loginUser = async (
  req: Request<{}, {}, LoginUserInput>,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.loginUserFromDB(req.body);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  registerUser,
  loginUser,
};
