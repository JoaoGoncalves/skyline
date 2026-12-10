import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingsQuery } from "./data/bookings-queries";
import { Panel } from "../../ui/Panel";
import { Link } from "react-router";
import { deleteBooking } from "./data/bookings-api";

export function BookingsPage() {
  const {
    data: bookings,
    isPending,
    isError,
    error,
    isFetching,
  } = useQuery(bookingsQuery);

  const queryClient = useQueryClient();
  const cancel = useMutation({
    mutationFn: deleteBooking,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: bookingsQuery.queryKey }),
  });

  if (isPending) return <p className="empty">Loading Bookings...</p>;
  if (isError)
    return (
      <p className="form-error">Could not load bookings: {error.message}</p>
    );

  return (
    <Panel
      title="My Bookings"
      actions={
        <span className="chip">
          {isFetching ? "refreshing…" : `${bookings.length} bookings`}
        </span>
      }
    >
      <title>Skyline • My Bookings</title>
      {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
      <ul className="bookings">
        {bookings.map((b) => {
          const cancelling = cancel.isPending && cancel.variables === b.id;
          return (
            <li key={b.id}>
              <Link to={`/flights/${b.flightId}`}>Flight #{b.flightId}</Link> ·{" "}
              {b.passenger} · {b.seats} × {b.flightClass}
              <button
                type="button"
                className="link"
                disabled={cancelling}
                onClick={() => cancel.mutate(b.id)}
              >
                {cancelling ? "Cancelling…" : "Cancel"}
              </button>
            </li>
          );
        })}
      </ul>
      {cancel.isError && <p className="form-error">Could not cancel this booking. Please try again.</p>} 
    </Panel>
  );
}
