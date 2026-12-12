export const GENDER_OPTIONS = ["Female", "Male", "Other"] as const;

export const SKIN_TYPE_OPTIONS = [
  "Normal",
  "Oily",
  "Dry",
  "Sensitive",
  "Combination",
] as const;

export const RACE_OPTIONS = ["Asian", "Black", "White", "Hispanic"] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const BIRTH_YEAR_MAX = 2026;
const BIRTH_YEAR_MIN = 1920;

export const BIRTH_YEARS = Array.from(
  { length: BIRTH_YEAR_MAX - BIRTH_YEAR_MIN + 1 },
  (_, index) => BIRTH_YEAR_MAX - index,
);
