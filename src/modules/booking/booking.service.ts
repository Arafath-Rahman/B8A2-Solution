import { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { AppError } from "../../middlewares/error.middleware";
import { bookEventInput } from "../../middlewares/zod.middleware";

const bookEventIntoDB = async (user: JwtPayload, payload: bookEventInput) => {
  const { event_id, tickets_booked } = payload;
  const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    event_id,
  ]);

  if (event.rowCount === 0) {
    throw new AppError("event not found", 404);
  }

  const { organizer_id, date, available_seats, price } = event.rows[0];
  if (user.id === organizer_id) {
    throw new AppError("organizer booking own event", 403);
  }

  if (Date.parse(date) < Date.now()) {
    throw new AppError("event already passed", 400);
  }

  if (available_seats <= tickets_booked) {
    throw new AppError("insufficient seats", 400);
  }

  const total_price = price * tickets_booked;

  await pool.query(
    `
    UPDATE events SET 
        available_seats = COALESCE($1, available_seats), 
        updated_at = NOW()
    WHERE id = $2 RETURNING *;
    `,
    [available_seats - tickets_booked, event_id],
  );

  const result = await pool.query(
    `
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status) VALUES ($1, $2, $3, $4, $5) RETURNING *;
    `,
    [event_id, user.id, tickets_booked, total_price, "confirmed"],
  );
  return result;
};

const getUserBookingsFromDB = async (user: JwtPayload) => {
  const result = await pool.query(
    `
            SELECT 
                b.id,
                json_build_object(
                    'id', e.id,
                    'title', e.title,
                    'date', e.date,
                    'location', e.location
                ) AS event,
                b.tickets_booked,
                b.total_price,
                b.status,
                b.created_at
                FROM bookings b
                INNER JOIN events e ON b.event_id = e.id
                WHERE b.attendee_id = $1
                ORDER BY created_at DESC
        `,
    [user.id],
  );
  return result;
};

const cancelBookingFromDB = async (id: number, user: JwtPayload) => {
  const result = await pool.query(`SELECT * FROM bookings WHERE id=$1`, [id]);
  if (result.rowCount === 0) {
    throw new AppError("booking not found", 404);
  }

  if (user.id !== result.rows[0].attendee_id) {
    throw new AppError("booking belongs to another user", 403);
  }

  if (result.rows[0].status === "cancelled") {
    throw new AppError("already cancelled", 409);
  }

  const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [
    result.rows[0].event_id,
  ]);
  if (Date.parse(event.rows[0].date) < Date.now()) {
    throw new AppError("event already passed", 400);
  }

  const updatedBooking = await pool.query(
    `
    UPDATE bookings SET 
        status = 'cancelled'
    WHERE id = $1 RETURNING *;
    `,
    [id],
  );
  console.log(
    event.rows[0].available_seats + updatedBooking.rows[0].tickets_booked,
    event.rows[0].id,
  );

  const updatedEvent = await pool.query(
    `
    UPDATE events SET available_seats = available_seats + $1
        WHERE id = $2;
    `,
    [updatedBooking.rows[0].tickets_booked, event.rows[0].id],
  );

  return updatedBooking;
};

export const bookService = {
  bookEventIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB,
};
