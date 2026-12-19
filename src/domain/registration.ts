import { AppError } from "@/domain/errors";
import { normalizeText } from "@/domain/text";

export type BookingDecision = "ok" | "not_bookable" | "duplicate" | "full";

export type WaitlistView = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  answer: string | null;
};

export type RegistrationView = {
  id: string;
  name: string;
  email: string;
  registeredAt: string;
  status: "confirmed" | "cancelled";
  answer: string | null;
  note: string | null;
};

export function decideRegistration(input: {
  status: "published" | "cancelled";
  startsAt: Date;
  closesAt?: Date | null;
  now: Date;
  capacity: number;
  confirmed: number;
  alreadyRegistered: boolean;
}): BookingDecision {
  const closed = input.closesAt ? input.closesAt.getTime() <= input.now.getTime() : false;
  if (input.status !== "published" || input.startsAt.getTime() <= input.now.getTime() || closed) {
    return "not_bookable";
  }
  if (input.alreadyRegistered) return "duplicate";
  if (input.confirmed >= input.capacity) return "full";
  return "ok";
}

export function guestAnswer(question: string | null, raw: unknown): string | null {
  if (!question) return null;
  const answer = normalizeText(raw, 1, 200);
  if (!answer) {
    throw new AppError(
      400,
      "VALIDATION",
      "Die Frage braucht eine Antwort mit 1 bis 200 Zeichen.",
    );
  }
  return answer;
}

export function organizerNote(raw: unknown): string | null {
  if (raw === undefined || raw === null || raw === "") return null;
  const note = normalizeText(raw, 1, 200);
  if (!note) {
    throw new AppError(400, "VALIDATION", "Die Notiz braucht 1 bis 200 Zeichen.");
  }
  return note;
}

export function seatsLabel(remaining: number, capacity: number): string {
  if (remaining <= 0) return "Ausgebucht";
  if (remaining === 1) return `1 von ${capacity} Plätzen frei`;
  return `${remaining} von ${capacity} Plätzen frei`;
}

export type SeatTone = "open" | "tight" | "full";

export function seatTone(remaining: number, capacity: number): SeatTone {
  if (capacity <= 0 || remaining <= 0) return "full";
  if (remaining / capacity <= 0.15) return "tight";
  return "open";
}
