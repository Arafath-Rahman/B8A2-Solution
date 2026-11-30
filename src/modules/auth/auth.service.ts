import bcrypt from "bcryptjs";
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";

import config from "../../config";
import { AppError } from "../../middlewares/error.middleware";
import { IUser, IUserLogin } from "./auth.interfaces";

const registerUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;
  const hashedPassword = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING id, name, email, role, created_at, updated_at;
    `,
    [name, email, hashedPassword, role],
  );
  return result;
};

const loginUserFromDB = async (payload: IUserLogin) => {
  const { email, password } = payload;
  const result = await getSingleUserByEmail(email);
  if (result.rowCount === 0) {
    throw new AppError("invalid email or password", 401);
  }
  const matchPassword = await bcrypt.compare(password, result.rows[0].password);
  if (matchPassword) {
    const jwtPayload = {
      id: result.rows[0].id,
      role: result.rows[0].role,
    };
    const token = jwt.sign(jwtPayload, config.jwt_secret, {
      expiresIn: config.jwt_expires_in,
    } as SignOptions);
    delete result.rows[0].password;
    delete result.rows[0].created_at;
    delete result.rows[0].updated_at;
    return { token, user: result.rows[0] };
  } else {
    throw new AppError("invalid email or password", 401);
  }
};

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized Access!");
  }
  const decoded = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    decoded.email,
  ]);

  if (user.rowCount === 0) {
    throw new Error("User not found");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };
  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  } as SignOptions);

  return { accessToken };
};

const getSingleUserByEmail = async (email: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  return result;
};

export const authService = {
  registerUserIntoDB,
  loginUserFromDB,
  getSingleUserByEmail,
  generateAccessToken,
};
