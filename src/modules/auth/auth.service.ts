import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import { IUser } from "./auth.interfaces";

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

const getSingleUserByEmail = async (email: string) => {
  const result = await pool.query(`SELECT * FROM users WHERE email=$1`, [
    email,
  ]);

  return result;
};

export const authService = {
  registerUserIntoDB,
  getSingleUserByEmail,
};
