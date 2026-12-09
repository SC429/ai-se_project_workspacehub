export const formatDateTime = (value: string | null | undefined) => {
  if (!value) {
    return "Not set";
  }

  return new Date(value).toLocaleString();
};

/**
 * Formats a date as an abbreviated month and four-digit year.
 *
 * @param value - The date string to format; missing or invalid values return an empty string.
 * @returns The formatted date, such as "Jan 2026", or an empty string for invalid input.
 * @example
 * formatDateMonthAndYear("2026-01-15"); // "Jan 2026"
 */
export const formatDateMonthAndYear = (value: string | null | undefined) => {
  if (typeof value !== "string" || value.trim() === "") {
    return "";
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
};

export const formatDateInput = (value: string | null | undefined) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const formatDateTimeInput = (value: string | null | undefined) => {
  if (!value) {
    return "";
  }

  return new Date(value).toISOString().slice(0, 16);
};
