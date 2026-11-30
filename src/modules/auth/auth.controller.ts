import { Request, Response } from "express";
import { RegisterUserInput } from "../../middlewares/zod.middleware";
import { authService } from "./auth.service";

const registerUser = async (
  req: Request<{}, {}, RegisterUserInput>,
  res: Response,
) => {
  try {
    const { email } = req.body;
    const user = await authService.getSingleUserByEmail(email);
    if (user.rowCount === 1) {
      res.status(409).json({
        success: false,
        message: "email already registered",
        errors: [
          { field: "email", message: `'${email}' email already registered` },
        ],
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
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error,
    });
  }
};

export const authController = {
  registerUser,
};
