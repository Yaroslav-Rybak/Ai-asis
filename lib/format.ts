export const formatCurrency = {
  format(value: number) {
    return `${formatInteger(value)} грн`;
  },
};

export const formatNumber = {
  format(value: number) {
    return formatInteger(value);
  },
};

export const formatPercent = {
  format(value: number) {
    return `${(value * 100).toFixed(1).replace(".", ",")}%`;
  },
};

export function formatHour(hour: number) {
  return `${hour.toString().padStart(2, "0")}:00`;
}

export function formatDate(date: string) {
  const [year, month, day] = date.split("-");

  return `${day}.${month}.${year}`;
}

export function formatDateRange(start: string, end: string) {
  return `${formatDate(start)} - ${formatDate(end)}`;
}

function formatInteger(value: number) {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();

  return `${sign}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
}
