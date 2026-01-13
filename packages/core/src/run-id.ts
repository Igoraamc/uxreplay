function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function generateRunId(date = new Date()) {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const random = Math.random().toString(16).slice(2, 8);

  return `${year}${month}${day}-${hours}${minutes}${seconds}_${random}`;
}
