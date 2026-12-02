import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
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

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
};
