const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const NAME_REGEX = /^[A-Za-z\s]{2,60}$/;
const OTP_REGEX = /^\d{6}$/;

function asCleanString(val, maxLen = 256) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

function isValidGmail(email) {
  const clean = asCleanString(email, 120);
  if (!clean) return false;
  return EMAIL_REGEX.test(clean);
}

function isStrongPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 8 || password.length > 128) return false;
  return PASSWORD_REGEX.test(password);
}

function isValidIndianPhone(phone) {
  const clean = asCleanString(String(phone ?? ''), 15);
  if (!clean) return false;
  return PHONE_REGEX.test(clean);
}

function isValidName(name) {
  const clean = asCleanString(name, 60);
  if (!clean) return false;
  return NAME_REGEX.test(clean);
}

function isValidOtp(otp) {
  const clean = asCleanString(otp, 6);
  if (!clean) return false;
  return OTP_REGEX.test(clean);
}

module.exports = {
  EMAIL_REGEX,
  PASSWORD_REGEX,
  PHONE_REGEX,
  NAME_REGEX,
  OTP_REGEX,
  asCleanString,
  isValidGmail,
  isStrongPassword,
  isValidIndianPhone,
  isValidName,
  isValidOtp,
};
