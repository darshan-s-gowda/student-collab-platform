const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

/**
 * Validates password strength: min 8 chars, at least 1 uppercase, 1 lowercase, 1 digit.
 */
const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer';
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include uppercase, lowercase, and a number';
  }
  return null;
};

/**
 * Validates email format.
 */
const validateEmail = (email) => {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
};

/**
 * Normalizes and validates a GitHub username (strips accidental URL prefixes).
 */
const sanitizeGithubUsername = (input) => {
  if (!input || typeof input !== 'string') return '';
  const cleaned = input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split('/')[0]
    .trim();
  if (!cleaned) return '';
  return GITHUB_USERNAME_REGEX.test(cleaned) ? cleaned : null;
};

/**
 * Sanitizes an array of skill/tech tags: trims, deduplicates, caps length and count.
 */
const sanitizeTagArray = (arr, maxItems = 15, maxLen = 40) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const result = [];
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
    if (result.length >= maxItems) break;
  }
  return result;
};

/**
 * Express middleware factory to validate ObjectId route params.
 */
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return res.status(400).json({ message: `Invalid ${paramName} format` });
  }
  next();
};

module.exports = {
  validatePassword,
  validateEmail,
  sanitizeGithubUsername,
  sanitizeTagArray,
  validateObjectId,
};
