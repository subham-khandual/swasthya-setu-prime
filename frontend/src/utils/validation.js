export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;
export const NAME_REGEX = /^[A-Za-z\s]{2,60}$/;
export const OTP_REGEX = /^\d{6}$/;

export function isValidGmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length <= 120 && EMAIL_REGEX.test(trimmed);
}

export function isStrongPassword(password) {
  return typeof password === 'string' && PASSWORD_REGEX.test(password);
}

export function isValidIndianPhone(phone) {
  return PHONE_REGEX.test(String(phone ?? '').trim());
}

export function isValidName(name) {
  return typeof name === 'string' && NAME_REGEX.test(name.trim());
}

export function isValidOtp(otp) {
  return typeof otp === 'string' && OTP_REGEX.test(otp.trim());
}
