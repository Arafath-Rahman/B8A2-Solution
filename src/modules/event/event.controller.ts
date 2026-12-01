import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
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

export const eventController = {
  createEvent,
};
