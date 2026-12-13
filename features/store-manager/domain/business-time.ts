const businessTimeZone = "Asia/Manila";

function getPart(value: Date, type: Intl.DateTimeFormatPartTypes): string {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: businessTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(value)
    .find((entry) => entry.type === type);

  if (!part) {
    throw new Error(`Missing ${type} date part.`);
  }

  return part.value;
}

export function businessDateKey(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError("A valid date is required.");
  }

  return `${getPart(date, "year")}-${getPart(date, "month")}-${getPart(date, "day")}`;
}

export function formatBusinessDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError("A valid date is required.");
  }

  return new Intl.DateTimeFormat("en-US", {
    timeZone: businessTimeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatBusinessDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError("A valid date is required.");
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: businessTimeZone,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatBusinessTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new RangeError("A valid date is required.");
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: businessTimeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
