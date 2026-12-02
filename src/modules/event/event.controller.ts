import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { AppError } from "../../middlewares/error.middleware";
import {
  EventIdParam,
  GetAllEventsQuery,
} from "../../middlewares/zod.middleware";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventService.createEventIntoDB(
      req.user as JwtPayload,
      req.body,
    );
    return res.status(201).json({
      success: true,
      messgae: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { search } = res.locals.query as GetAllEventsQuery;
    const result = await eventService.getAllEventsFromDB(search);
    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = res.locals.params as EventIdParam;
    const result = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);
    if (result.rows.length === 0) {
      throw new AppError(`event not found`, 404);
    }

    const event = await eventService.getEventByIdFromDB(id);
    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = res.locals.params as EventIdParam;
    const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

    if (event.rows.length === 0) {
      throw new AppError("event not found", 404);
    }

    const user = req.user as JwtPayload;
    if (user.id !== event.rows[0].organizer_id) {
      throw new AppError("not the owner", 403);
    }

    const updatedEvent = await eventService.updateEventAtDB(id, req.body);
    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: updatedEvent.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = res.locals.params as EventIdParam;
    const event = await pool.query(`SELECT * FROM events WHERE id=$1`, [id]);

    if (event.rows.length === 0) {
      throw new AppError("event not found", 404);
    }

    const user = req.user as JwtPayload;
    if (user.id !== event.rows[0].organizer_id) {
      throw new AppError("not the owner", 403);
    }
    const anyConfirmBookings = await pool.query(
      `
    SELECT * FROM bookings WHERE event_id = $1 AND status = 'confirmed';
    `,
      [id],
    );

    if (anyConfirmBookings.rowCount !== 0) {
      throw new AppError("event has confirmed bookings", 400);
    }

    const result = await eventService.deleteEventFromDB(id);
    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
