import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { bookService } from "./booking.service";

const bookEventTickets = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookService.bookEventIntoDB(
      req.user as JwtPayload,
      req.body,
    );
    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await bookService.getUserBookingsFromDB(
      req.user as JwtPayload,
    );

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  bookEventTickets,
  getUserBookings,
};
