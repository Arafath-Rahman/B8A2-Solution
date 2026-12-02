import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../config/db";
import { Role } from "../utils/types";
import { AppError } from "./error.middleware";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError("missing/invalid token", 401);
      }

      let decoded;
      try {
        decoded = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
      } catch (error) {
        throw new AppError("missing/invalid token", 401);
      }

      const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [
        decoded.id,
      ]);

      if (user.rowCount === 0) {
        throw new AppError("user not found", 404);
      }

      if (!roles.includes(user.rows[0].role)) {
        throw new AppError("caller is not an organizer", 403);
      }

      req.user = decoded;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
