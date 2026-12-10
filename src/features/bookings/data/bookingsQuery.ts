import { queryOptions } from "@tanstack/react-query";
import { fetchAllBookings } from "./bookings-api";


export const bookingsQuery = queryOptions({
    queryKey: ['bookings'],
    queryFn: ({signal}) => fetchAllBookings(signal),
})