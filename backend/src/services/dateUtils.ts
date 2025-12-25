/**
 * Date Utility Functions
 * All date operations use UTC timezone
 */

/**
 * Formats a Date object to DD/MM/YYYY string
 * @param date - Date object (assumed to be in UTC)
 * @returns Date string in DD/MM/YYYY format
 */
export function formatDateToDDMMYYYY(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const year = date.getUTCFullYear();
  
  return `${day}/${month}/${year}`;
}

/**
 * Gets current date in UTC
 * @returns Date object representing current UTC date
 */
export function getCurrentUTCDate(): Date {
  return new Date();
}

/**
 * Subtracts days from a given date
 * @param date - Starting date
 * @param days - Number of days to subtract
 * @returns New Date object with days subtracted
 */
export function subtractDays(date: Date, days: number): Date {
  const newDate = new Date(date);
  newDate.setUTCDate(newDate.getUTCDate() - days);
  return newDate;
}

/**
 * Converts a Date object to ISO 8601 string in UTC
 * @param date - Date object
 * @returns ISO 8601 formatted string
 */
export function toISOString(date: Date): string {
  return date.toISOString();
}

/**
 * Parses DD/MM/YYYY string to Date object
 * @param dateStr - Date string in DD/MM/YYYY format
 * @returns Date object in UTC
 */
export function parseDDMMYYYY(dateStr: string): Date | null {
  const parts = dateStr.split('/');
  
  if (parts.length !== 3) {
    return null;
  }
  
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // months are 0-indexed
  const year = parseInt(parts[2], 10);
  
  if (isNaN(day) || isNaN(month) || isNaN(year)) {
    return null;
  }
  
  return new Date(Date.UTC(year, month, day));
}
