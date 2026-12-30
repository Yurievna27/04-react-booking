import type { Room } from "@/types/room";
import type { Booking } from "@/types/booking";
const apiUrl = import.meta.env.VITE_API_URL;

export async function fetchRooms(): Promise<Room[]> {
  const res = await fetch(`${apiUrl}/rooms`);

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  const data: Room[] = await res.json();
  console.log(data);
  return data;
}
export async function createBooking(
  booking: Omit<Booking, "id" | "createdAt">
): Promise<Booking> {
  const response = await fetch(`${apiUrl}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(booking),
  });

  if (!response.ok) {
    throw new Error("Failed to create booking");
  }

  return response.json();
}
