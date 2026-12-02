import { NextFunction, Request, Response } from "express";
import { z } from "zod";

export const registerUserSchema = z.object({
  name: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Name is required"
          : "Name must be a string",
    })
    .trim()
    .min(2, { error: "Name must be at least 2 characters" }),

  email: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Email is required"
          : "Email must be a string",
    })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Invalid email address" })),

  password: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Password is required"
          : "Password must be a string",
    })
    .min(1, { error: "Password is required" }),

  role: z
    .enum(["attendee", "organizer"], {
      error: "Role must be either attendee or organizer",
    })
    .default("attendee"),
});

export const loginUserSchema = registerUserSchema.pick({
  email: true,
  password: true,
});

export const createEventSchema = z.object({
  title: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Title is required"
          : "Title must be a string",
    })
    .min(1, "Title can not be empty"),

  description: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Description is required"
          : "Description must be a string",
    })
    .min(1, "Description can not be empty"),

  category: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "Category is required"
          : "Category must be a string",
    })
    .min(1, "Category can not be empty"),

  date: z.iso
    .datetime({
      error: (issue) =>
        issue.input === undefined
          ? "Event date is required"
          : "Date must be a valid ISO datetime string",
    })
    .refine((val) => new Date(val) > new Date(), {
      error: "Event date must be in the future",
    }),

  location: z.string({
    error: (issue) =>
      issue.input === undefined
        ? "Location is required"
        : "Location must be a string",
  }),

  total_seats: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Total seats is required"
          : "Total seats must be a number",
    })
    .int({ error: "Total seats must be a whole number" })
    .positive({ error: "Total seats must be at least 1" }),

  price: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Price is required"
          : "Price must be a number",
    })
    .nonnegative({ error: "Price cannot be negative" }),
});

export const getAllEventsQuerySchema = z.object({
  search: z
    .string({ error: "Search query must be a string" })
    .trim()
    .transform((val) => (val === "" ? undefined : val))
    .optional(),
});

export const eventIdParamSchema = z.object({
  id: z.coerce
    .number({ error: "Event ID must be a valid number" })
    .int({ error: "Event ID must be an integer" })
    .positive({ error: "Event ID must be a positive number" }),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    error: "empty body",
  });

export const bookEventSchema = z.object({
  event_id: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Event ID is required"
          : "Event ID must be a number",
    })
    .int({ error: "Event ID must be a whole number" })
    .positive({ error: "Event ID must be a positive number" }),

  tickets_booked: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Tickets booked is required"
          : "Tickets booked must be a number",
    })
    .int({ error: "Tickets booked must be a whole number" })
    .positive({ error: "Must book at least 1 ticket" }),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type GetAllEventsQuery = z.infer<typeof getAllEventsQuerySchema>;
export type EventIdParam = z.infer<typeof eventIdParamSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type bookEventInput = z.infer<typeof bookEventSchema>;

export const validateReqBody =
  (schema: z.ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
      return;
    }

    req.body = result.data;
    next();
  };

export const validateQuery =
  (schema: z.ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors,
      });
      return;
    }

    res.locals.query = result.data;
    next();
  };

export const validateParams =
  (schema: z.ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      res.status(400).json({
        success: false,
        message: "invalid id",
        errors,
      });
      return;
    }

    res.locals.params = result.data;
    next();
  };
