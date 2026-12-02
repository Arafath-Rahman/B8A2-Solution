import { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { AppError } from "../../middlewares/error.middleware";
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

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1 OR description ILIKE $1
    `,
      [`%${search}%`],
    );
    return result;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result;
};

const getEventByIdFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT 
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    INNER JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
  `,
    [id],
  );

  if (result.rows.length === 0) {
    throw new AppError(`event not found`, 404);
  }

  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
};
