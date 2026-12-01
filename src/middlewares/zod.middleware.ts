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
  title: z.string({
    error: (issue) =>
      issue.input === undefined
        ? "Title is required"
        : "Title must be a string",
  }),

  description: z.string({
    error: (issue) =>
      issue.input === undefined
        ? "Description is required"
        : "Description must be a string",
  }),

  category: z.string({
    error: (issue) =>
      issue.input === undefined
        ? "Category is required"
        : "Category must be a string",
  }),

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

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;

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
