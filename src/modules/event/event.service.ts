import { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

const createEventIntoDB = async (user: JwtPayload, payload: IEvent) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats,available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      user.id,
    ],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
};
