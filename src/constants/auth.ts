export const DEMO_EMAIL = "admin@email.com";
export const DEMO_PASSWORD = "admin123";
export const MIN_SIGNUP_PASSWORD_LENGTH = 8;

export function isValidEmail(email: string) {
  const value = email.trim();
  if (value.length === 0 || /\s/.test(value)) {
    return false;
  }

  const at = value.indexOf("@");
  if (at <= 0 || at !== value.lastIndexOf("@")) {
    return false;
  }

  const domain = value.slice(at + 1);
  const dot = domain.indexOf(".");
  return dot > 0 && dot < domain.length - 1;
}
