// Verhoeff checksum algorithm — used by UIDAI for Aadhaar number validation.
// Returns true if the number passes the checksum, false otherwise.

const d = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const p = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const inv = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/**
 * Validates a numeric string using the Verhoeff checksum algorithm.
 *
 * @param {string | number} num - The number to validate (digits only).
 * @returns {boolean} true if valid, false if not.
 *
 * @example
 * verhoeffCheck('499118665246') // true  — valid Aadhaar checksum
 * verhoeffCheck('123456789012') // false — invalid checksum
 */
const verhoeffCheck = (num) => {
  const digits = String(num).replace(/\s/g, "").split("").map(Number).reverse();
  let c = 0;
  digits.forEach((digit, i) => {
    c = d[c][p[i % 8][digit]];
  });
  return c === 0;
};

/**
 * Generates a valid Verhoeff check digit for a given numeric string.
 * Useful for generating test Aadhaar numbers.
 *
 * @param {string | number} num - The number without its check digit.
 * @returns {number} The check digit to append.
 *
 * @example
 * verhoeffGenerate('49911866524') // returns the digit that makes it a valid 12-digit Aadhaar
 */
export const verhoeffGenerate = (num) => {
  const digits = ("0" + String(num).replace(/\s/g, ""))
    .split("")
    .map(Number)
    .reverse();
  let c = 0;
  digits.forEach((digit, i) => {
    c = d[c][p[i % 8][digit]];
  });
  return inv[c];
};

export default verhoeffCheck;
