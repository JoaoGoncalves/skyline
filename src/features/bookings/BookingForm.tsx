import { useActionState, useOptimistic } from "react";
import type { Booking, NewBooking, OptimisticBooking } from "./data/booking";
import { createBooking } from "./data/bookings-api";
import { BookingList } from "./BookingList";
import { SubmitButton } from "../../ui/SubmitButton";
import { bookingSchema, type BookingErrors, type BookingInput } from "./data/booking-schema";
import {z} from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { bookingsQuery } from "./data/bookings-queries";

type BookingValues = Partial<Record<keyof BookingInput, string>>;  

type BookingState = {
  bookings: Booking[];
  error: string | null;
  errors: BookingErrors;
  values?: BookingValues;
};

type BookingFormProps = {
  flightId: number;
  initialBookings: Booking[];
};

export function BookingForm({ flightId, initialBookings }: BookingFormProps) {

   const [state, formAction] = useActionState (bookFlight, {
    bookings: initialBookings,
    error: null,
    errors: {},
   })

   const queryClient = useQueryClient()

   const [optimisticBookings, addOptimisticBooking] = useOptimistic<OptimisticBooking[], OptimisticBooking>(
    state.bookings,
    (current, booking) => [...current , booking]
   )



   async function bookFlight(prev: BookingState, formData: FormData): Promise<BookingState> {

    const values = Object.fromEntries(formData) as BookingValues;
    const result = bookingSchema.safeParse(values);

    if(!result.success){
      return {...prev, error: null, errors: z.flattenError(result.error).fieldErrors, values}
    }

    const newBooking: NewBooking = {
      flightId, 
      ...result.data,
    };

    addOptimisticBooking({ ...newBooking, id: -Date.now(), createdAt: new Date().toISOString(), pending: true }); 

    try {
      const booking = await createBooking(newBooking);
      queryClient.invalidateQueries({ queryKey: bookingsQuery.queryKey });
      
      return { bookings: [...prev.bookings, booking], error: null, errors: {}};
    } catch {
      return { ...prev, error: 'Could not book this flight. Please try again.', errors: {} , values };
    }
  }

  return (
    <>
      <BookingList bookings={optimisticBookings} />
      <form className="booking" action={formAction} noValidate>

        <div className="field">
          <label htmlFor="passenger">Passenger</label>
          <input id="passenger" name="passenger" defaultValue={state.values?.passenger} aria-invalid={!!state.errors.passenger} />
          {state.errors.passenger && <p className="field-error">{state.errors.passenger[0]}</p>}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" defaultValue={state.values?.email} aria-invalid={!!state.errors.email} />
          {state.errors.email && <p className="field-error">{state.errors.email[0]}</p>}
        </div>

        <div className="field">
          <label htmlFor="seats">Seats</label>
          <input id="seats" name="seats" type="number" defaultValue={state.values?.seats ?? 1} aria-invalid={!!state.errors.seats}   />
          {state.errors.seats && <p className="field-error">{state.errors.seats[0]}</p>}
        </div>

        <div className="field">
          <label htmlFor="flightClass">Class</label>
          <select id="flightClass" name="flightClass" defaultValue={state.values?.flightClass ?? 'economy'}>
            <option value="economy">economy</option>
            <option value="business">business</option>
            <option value="first">first</option>
          </select>
          {state.errors.flightClass && <p className="field-error">{state.errors.flightClass[0]}</p>}
        </div>

         <SubmitButton pendingText="Booking…">Book</SubmitButton>
        {state.error && <p className="form-error">{state.error}</p>}
      </form>
    </>
  );

}


