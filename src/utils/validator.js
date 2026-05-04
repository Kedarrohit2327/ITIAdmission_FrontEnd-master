import verhoeffCheck from "./verhoeffCheck";

class Validator {
  // ============ BASIC VALIDATION ============

  static isRequired(message = "This field is required") {
    return (value) => {
      return value && value.toString().trim().length > 0 ? null : message;
    };
  }

  static isSelected(message = "Please make a selection") {
    return (value) => {
      if (value === null || value === undefined || value === "") return message;
      if (typeof value === "string" && value.trim().length === 0)
        return message;
      return null;
    };
  }

  static minLength(min, message) {
    return (value) => {
      if (!value) return null;
      return value.length >= min
        ? null
        : message || `Minimum ${min} characters required`;
    };
  }

  static maxLength(max, message) {
    return (value) => {
      if (!value) return null;
      return value.length <= max
        ? null
        : message || `Maximum ${max} characters allowed`;
    };
  }

  static lengthBetween(min, max, message) {
    return (value) => {
      if (!value) return null;
      const len = value.length;
      return len >= min && len <= max
        ? null
        : message || `Length must be between ${min} and ${max} characters`;
    };
  }

  static exactLength(length, message) {
    return (value) => {
      if (!value) return null;
      return value.length === length
        ? null
        : message || `Must be exactly ${length} characters`;
    };
  }

  static pattern(regex, message = "Invalid format") {
    return (value) => {
      if (!value) return null;
      return regex.test(value) ? null : message;
    };
  }

  // ============ STRING VALIDATION ============

  static email(message = "Invalid email address") {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return (value) => {
      if (!value) return null;
      return emailRegex.test(value) ? null : message;
    };
  }

  static mobileNumber(message = "Please enter a valid 10-digit mobile number") {
    return (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\s/g, "");
      return /^[6-9]\d{9}$/.test(cleaned) ? null : message;
    };
  }

  static url(message = "Invalid URL") {
    const urlRegex =
      /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    return (value) => {
      if (!value) return null;
      return urlRegex.test(value) ? null : message;
    };
  }

  static alphabetsOnly(message = "Only alphabets and spaces are allowed") {
    return (value) => {
      if (!value) return null;
      return /^[A-Za-z\s]+$/.test(value) ? null : message;
    };
  }

  static alphaNumericOnly(message = "Only letters and numbers allowed") {
    return (value) => {
      if (!value) return null;
      return /^[a-zA-Z0-9]+$/.test(value) ? null : message;
    };
  }

  static numericOnly(message = "Only numbers allowed") {
    return (value) => {
      if (!value) return null;
      return /^\d+$/.test(value) ? null : message;
    };
  }

  static noSpecialChars(message = "Special characters are not allowed") {
    return (value) => {
      if (!value) return null;
      return /^[a-zA-Z0-9\s]+$/.test(value) ? null : message;
    };
  }

  // ============ NUMBER VALIDATION ============

  static minValue(minValue, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      return !isNaN(num) && num >= minValue
        ? null
        : message || `Value must be at least ${minValue}`;
    };
  }

  static maxValue(maxValue, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      return !isNaN(num) && num <= maxValue
        ? null
        : message || `Value must be at most ${maxValue}`;
    };
  }

  static betweenValue(min, max, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      return !isNaN(num) && num >= min && num <= max
        ? null
        : message || `Value must be between ${min} and ${max}`;
    };
  }

  static integerValue(message = "Must be a whole number") {
    return (value) => {
      if (!value) return null;
      return /^-?\d+$/.test(value) ? null : message;
    };
  }

  static positiveValue(message = "Must be a positive number") {
    return (value) => {
      if (!value) return null;
      const num = parseFloat(value);
      return !isNaN(num) && num > 0 ? null : message;
    };
  }

  static negativeValue(message = "Must be a negative number") {
    return (value) => {
      if (!value) return null;
      const num = parseFloat(value);
      return !isNaN(num) && num < 0 ? null : message;
    };
  }

  static decimal(decimalPlaces = 2, message) {
    return (value) => {
      if (!value) return null;
      const regex = new RegExp(`^\\d+(\\.\\d{1,${decimalPlaces}})?$`);
      return regex.test(value)
        ? null
        : message ||
            `Enter a valid number (max ${decimalPlaces} decimal places)`;
    };
  }

  static yearRange(minYear = 1970, message) {
    return (value) => {
      if (!value) return null; // let isRequired handle empty
      const year = parseInt(value, 10);
      const currentYear = new Date().getFullYear();
      if (isNaN(year)) return message || `Please enter a valid year.`;
      if (year < minYear) return message || `Year must be ${minYear} or later.`;
      if (year > currentYear)
        return message || `Year cannot be more than ${currentYear}.`;
      return null;
    };
  }

  // ============ DATE VALIDATION ============

  static isValidDateFormat(format = "DD/MM/YYYY", message) {
    return (value) => {
      if (!value) return null;

      let dateRegex;
      let errorMsg = message || "Invalid date format";

      switch (format) {
        case "YYYY-MM-DD":
          dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          errorMsg = message || "Date must be in YYYY-MM-DD format";
          break;
        case "MM/DD/YYYY":
          dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
          errorMsg = message || "Date must be in MM/DD/YYYY format";
          break;
        case "DD/MM/YYYY":
          dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
          errorMsg = message || "Date must be in DD/MM/YYYY format";
          break;
        case "DD-MM-YYYY":
          dateRegex = /^\d{2}-\d{2}-\d{4}$/;
          errorMsg = message || "Date must be in DD-MM-YYYY format";
          break;
        default:
          dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      }

      if (!dateRegex.test(value)) {
        return errorMsg;
      }

      let year, month, day;

      if (format === "YYYY-MM-DD") {
        [year, month, day] = value.split("-").map(Number);
      } else if (format === "MM/DD/YYYY") {
        [month, day, year] = value.split("/").map(Number);
      } else if (format === "DD/MM/YYYY") {
        [day, month, year] = value.split("/").map(Number);
      } else if (format === "DD-MM-YYYY") {
        [day, month, year] = value.split("-").map(Number);
      }

      const date = new Date(year, month - 1, day);
      const isValid =
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;

      return isValid ? null : "Invalid date";
    };
  }

  static minDate(minDate, message) {
    return (value) => {
      if (!value) return null;
      const inputDate = new Date(value);
      const min = typeof minDate === "string" ? new Date(minDate) : minDate;
      return inputDate >= min
        ? null
        : message || `Date must be on or after ${min.toLocaleDateString()}`;
    };
  }

  static maxDate(maxDate, message) {
    return (value) => {
      if (!value) return null;
      const inputDate = new Date(value);
      const max = typeof maxDate === "string" ? new Date(maxDate) : maxDate;
      return inputDate <= max
        ? null
        : message || `Date must be on or before ${max.toLocaleDateString()}`;
    };
  }

  static age(minAge, maxAge, message) {
    return (value) => {
      if (!value) return null;
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      if (minAge !== undefined && maxAge !== undefined) {
        return age >= minAge && age <= maxAge
          ? null
          : message || `Age must be between ${minAge} and ${maxAge}`;
      } else if (minAge !== undefined) {
        return age >= minAge
          ? null
          : message || `Must be at least ${minAge} years old`;
      }

      return null;
    };
  }

  static futureDate(message = "Date must be in the future") {
    return (value) => {
      if (!value) return null;
      const inputDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return inputDate > today ? null : message;
    };
  }

  static pastDate(message = "Date must be in the past") {
    return (value) => {
      if (!value) return null;
      const inputDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return inputDate < today ? null : message;
    };
  }

  static isValidDate(message = "Please enter a valid date") {
    return (value) => {
      if (!value) return null;
      const date = new Date(value);
      return !isNaN(date.getTime()) ? null : message;
    };
  }

  static minAge(minAge, message) {
    return (value) => {
      if (!value) return null;
      const birthDate = new Date(value);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();

      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }

      return age >= minAge
        ? null
        : message || `You must be at least ${minAge} years old`;
    };
  }

  static isOnOrAfterDate(minDateStr, message) {
    return (value) => {
      if (!value || !minDateStr) return null;
      const [d1, m1, y1] = value.split("/");
      const [d2, m2, y2] = minDateStr.split("/");
      const val = new Date(Number(y1), Number(m1) - 1, Number(d1));
      const min = new Date(Number(y2), Number(m2) - 1, Number(d2));
      return val >= min ? null : message;
    };
  }

  // ============ COMPARISON VALIDATION ============

  static equals(compareValue, message = "Values do not match") {
    return (value) => {
      return value === compareValue ? null : message;
    };
  }

  static notEquals(compareValue, message = "Values must not be the same") {
    return (value) => {
      return value !== compareValue ? null : message;
    };
  }

  static greaterThan(compareValue, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      const compare = parseFloat(compareValue);
      return !isNaN(num) && !isNaN(compare) && num > compare
        ? null
        : message || `Value must be greater than ${compareValue}`;
    };
  }

  static greaterThanOrEqual(compareValue, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      const compare = parseFloat(compareValue);
      return !isNaN(num) && !isNaN(compare) && num >= compare
        ? null
        : message || `Value must be greater than or equal to ${compareValue}`;
    };
  }

  static lessThan(compareValue, message) {
    return (value) => {
      if (value === "" || value === null || value === undefined) return null;
      const num = parseFloat(value);
      const compare = parseFloat(compareValue);
      return !isNaN(num) && !isNaN(compare) && num < compare
        ? null
        : message || `Value must be less than ${compareValue}`;
    };
  }

  static matchesField(otherFieldValue, message = "Values do not match") {
    return (value) => {
      return value === otherFieldValue ? null : message;
    };
  }

  static strongPassword(
    message = "Password must be at least 8 characters with uppercase, lowercase, number, and special character",
  ) {
    return (value) => {
      if (!value) return null;

      const hasUpperCase = /[A-Z]/.test(value);
      const hasLowerCase = /[a-z]/.test(value);
      const hasNumber = /\d/.test(value);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
      const isLongEnough = value.length >= 8;

      if (
        !hasUpperCase ||
        !hasLowerCase ||
        !hasNumber ||
        !hasSpecialChar ||
        !isLongEnough
      ) {
        return message;
      }
      return null;
    };
  }

  // ============ SPECIAL VALIDATION ============

  static password(options = {}, message) {
    const {
      minLength = 8,
      maxLength = 128,
      requireUppercase = true,
      requireLowercase = true,
      requireNumber = true,
      requireSpecial = true,
      customPattern = null,
    } = options;

    return (value) => {
      if (!value) return null;

      const errors = [];

      if (value.length < minLength) {
        errors.push(`at least ${minLength} characters`);
      }

      if (value.length > maxLength) {
        errors.push(`at most ${maxLength} characters`);
      }

      if (requireUppercase && !/[A-Z]/.test(value)) {
        errors.push("one uppercase letter");
      }

      if (requireLowercase && !/[a-z]/.test(value)) {
        errors.push("one lowercase letter");
      }

      if (requireNumber && !/\d/.test(value)) {
        errors.push("one number");
      }

      if (
        requireSpecial &&
        !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)
      ) {
        errors.push("one special character");
      }

      if (customPattern && !customPattern.test(value)) {
        errors.push("the required pattern");
      }

      if (errors.length > 0) {
        return message || `Password must contain ${errors.join(", ")}`;
      }

      return null;
    };
  }

  static creditCard(message = "Invalid credit card number") {
    return (value) => {
      if (!value) return null;

      const cardNumber = value.replace(/\s/g, "");

      if (!/^\d{13,19}$/.test(cardNumber)) {
        return message;
      }

      let sum = 0;
      let isEven = false;

      for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);

        if (isEven) {
          digit *= 2;
          if (digit > 9) {
            digit -= 9;
          }
        }

        sum += digit;
        isEven = !isEven;
      }

      return sum % 10 === 0 ? null : message;
    };
  }

  static ipAddress(message = "Invalid IP address") {
    return (value) => {
      if (!value) return null;

      const ipRegex =
        /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      return ipRegex.test(value) ? null : message;
    };
  }

  static zipCode(message = "Please enter valid zip code.") {
    return (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\s/g, "");
      return /^[1-9]\d{5}$/.test(cleaned) ? null : message;
    };
  }

  static panCard(message = "Enter a valid PAN number (e.g. ABCDE1234F)") {
    return (value) => {
      if (!value) return null;
      return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.toUpperCase())
        ? null
        : message;
    };
  }

  static aadhaarVerhoeff(message = "Enter a valid 12-digit Aadhaar number") {
    return (value) => {
      if (!value) return null;

      const clean = String(value).replace(/\s|-/g, "");

      if (!/^\d{12}$/.test(clean)) return message;
      if (/^[01]/.test(clean)) return message;
      if (/^(\d)\1{11}$/.test(clean)) return message;
      if (!verhoeffCheck(clean)) return message;

      return null;
    };
  }

  static apaarId(message = "Please enter valid apaar id.") {
    return (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\s/g, "");
      return /^[1-9]\d{11}$/.test(cleaned) ? null : message;
    };
  }

  // ============ CUSTOM VALIDATION ============

  static custom(validatorFn, message = "Validation failed") {
    return (value) => {
      try {
        const result = validatorFn(value);
        return result ? null : message;
      } catch (error) {
        return error.message || "Validation failed";
      }
    };
  }

  static compose(...validators) {
    return (value) => {
      for (const validator of validators) {
        const error =
          typeof validator === "function" ? validator(value) : validator;
        if (error) return error;
      }
      return null;
    };
  }

  // ============ CONDITIONAL VALIDATION ============

  static requiredIf(condition, message = "This field is required") {
    return (value) => {
      if (condition && (!value || value.toString().trim().length === 0)) {
        return message;
      }
      return null;
    };
  }

  static requiredUnless(condition, message = "This field is required") {
    return (value) => {
      if (!condition && (!value || value.toString().trim().length === 0)) {
        return message;
      }
      return null;
    };
  }

  static requiredIfEquals(
    otherFieldValue,
    targetValue,
    message = "This field is required",
  ) {
    return (value) => {
      if (otherFieldValue === targetValue) {
        if (!value || value.toString().trim().length === 0) return message;
      }
      return null;
    };
  }

  // ============ CAPTCHA VALIDATION ============

  static captchaRequired(message = "Please complete the captcha verification") {
    return (value) => {
      if (!value || value.toString().trim().length === 0) {
        return message;
      }
      return null;
    };
  }

  static captchaMatch(
    correctAnswer,
    caseSensitive = false,
    message = "Captcha is incorrect",
  ) {
    return (value) => {
      if (!value) return null;

      const userAnswer = caseSensitive
        ? value.trim()
        : value.trim().toLowerCase();
      const correct = caseSensitive
        ? correctAnswer
        : correctAnswer.toLowerCase();

      return userAnswer === correct ? null : message;
    };
  }
}

export default Validator;
