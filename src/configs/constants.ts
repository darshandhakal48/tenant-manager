export const APP_NAME = "Room Rental";
export const APP_DESCRIPTION = "Personal rental property management";

export const BILL_CATEGORIES = ["electricity", "gas", "internet"] as const;
export const RECEIPT_CATEGORIES = ["rent", "electricity", "gas", "internet"] as const;

export const PERIOD_MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
] as const;

export const FORTNIGHTS = [
  { value: 1, label: "Fortnight 1" },
  { value: 2, label: "Fortnight 2" },
] as const;
