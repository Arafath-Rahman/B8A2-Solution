import { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { AppError } from "../../middlewares/error.middleware";
import { UpdateEventInput } from "../../middlewares/zod.middleware";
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
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price, 
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    INNER JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
  `,
    [id],
  );

  return result.rows[0];
};

const updateEventAtDB = async (eventId: number, payload: UpdateEventInput) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const confirmed_tickets_query = await pool.query(
    `
    SELECT SUM(tickets_booked) as total_confirmed_tickets FROM bookings
    WHERE event_id = $1 AND status = 'confirmed'
    `,
    [eventId],
  );

  const confirmedTicketsSold =
    confirmed_tickets_query.rows[0].total_confirmed_tickets;
  let available_seats = null;

  if (total_seats) {
    if (total_seats < confirmedTicketsSold) {
      throw new AppError("total_seats below tickets sold", 400);
    }
    available_seats = total_seats - confirmedTicketsSold;
  }

  const result = await pool.query(
    `
      UPDATE events SET
          title = COALESCE($1, title),
          description = COALESCE($2, description),
          category = COALESCE($3, category),
          date = COALESCE($4, date),
          location = COALESCE($5, location),
          total_seats = COALESCE($6, total_seats),
          available_seats = COALESCE($7, available_seats),
          price = COALESCE($8, price),
          updated_at = NOW()
      WHERE id = $9 RETURNING *;
      `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      eventId,
    ],
  );

  return result;
};

const deleteEventFromDB = async (id: Number) => {
  const result = await pool.query(
    `
    DELETE FROM events WHERE id = $1
    `,
    [id],
  );
  return null;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getEventByIdFromDB,
  updateEventAtDB,
  deleteEventFromDB,
};
