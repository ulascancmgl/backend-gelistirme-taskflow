import { exactText, pattern, text } from './rules.js';

const MAX_PASSWORD_LENGTH = 128;

export const username = pattern(
  /^[a-z0-9_-]{3,30}$/,
  '3-30 karakter olmalı; yalnızca a-z, 0-9, _ ve - içermelidir',
);

export const registerSchema = {
  username: { rule: username, required: true },
  fullName: { rule: text(2, 80), required: true },
  password: { rule: exactText(8, MAX_PASSWORD_LENGTH), required: true },
};

export const loginSchema = {
  username: { rule: exactText(1, 30), required: true },
  password: { rule: exactText(1, MAX_PASSWORD_LENGTH), required: true },
};
