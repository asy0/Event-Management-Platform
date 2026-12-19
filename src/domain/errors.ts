export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export function mapDbError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("EVENT_FULL")) {
    return new AppError(
      409,
      "EVENT_FULL",
      "Für diese Veranstaltung sind keine Plätze mehr frei.",
    );
  }
  if (message.includes("EVENT_NOT_BOOKABLE")) {
    return new AppError(
      409,
      "EVENT_NOT_BOOKABLE",
      "Diese Veranstaltung kann nicht mehr gebucht werden.",
    );
  }
  if (message.includes("CAPACITY_TOO_LOW")) {
    return new AppError(
      409,
      "CAPACITY_TOO_LOW",
      "Die Platzzahl darf nicht unter die bereits vorhandenen Anmeldungen sinken.",
    );
  }
  if (message.includes("EVENT_NOT_EDITABLE")) {
    return new AppError(
      409,
      "EVENT_NOT_EDITABLE",
      "Abgesagte Veranstaltungen können nicht mehr geändert werden.",
    );
  }
  if (isUniqueViolation(error)) {
    if (message.includes("registrations_email")) {
      return new AppError(
        409,
        "ALREADY_REGISTERED",
        "Diese E-Mail-Adresse ist für die Veranstaltung bereits angemeldet.",
      );
    }
    if (message.includes("waitlist_email")) {
      return new AppError(
        409,
        "ALREADY_WAITING",
        "Diese E-Mail-Adresse steht für die Veranstaltung schon auf der Warteliste.",
      );
    }
    if (message.includes("organizers_email")) {
      return new AppError(
        409,
        "EMAIL_TAKEN",
        "Diese E-Mail-Adresse ist bereits registriert.",
      );
    }
    return new AppError(409, "CONFLICT", "Der Datensatz existiert bereits.");
  }

  console.error(error);
  return new AppError(
    500,
    "INTERNAL",
    "Die Anfrage konnte nicht verarbeitet werden.",
  );
}
