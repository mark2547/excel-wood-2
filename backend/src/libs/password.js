import argon2 from "argon2";

// Argon2 configuration
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // ~19 MB
  timeCost: 2,
  parallelism: 1,
};

export const hashPassword = async (password) => {
  return await argon2.hash(password, ARGON2_OPTIONS);
};

export const verifyPassword = async (hashedPassword, plainPassword) => {
  return await argon2.verify(hashedPassword, plainPassword);
};
