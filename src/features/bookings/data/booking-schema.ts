import {z} from "zod";


export const bookingSchema = z.object({
  passenger: z.string().trim().min(2, 'At least 2 characters'),
  email: z.email('Not a valid email'),
  seats: z.coerce.number().int().min(1, 'At least 1 seat').max(9, 'At most 9 seats'),
  flightClass: z.enum(['economy', 'business', 'first']),
});

export type BookingInput = z.infer<typeof bookingSchema>;

export type BookingErrors = Partial<Record<keyof BookingInput, string[]>>;