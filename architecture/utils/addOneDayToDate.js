export const addOneDayToDate = (date) => {
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);

  return date;
};
