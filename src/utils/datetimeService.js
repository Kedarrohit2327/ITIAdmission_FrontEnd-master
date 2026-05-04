export function getIstDateTime() {
  const date = new Date();
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60000;
  const istDate = new Date(utcTime + 5.5 * 60 * 60 * 1000);

  const year = istDate.getFullYear();
  const month = String(istDate.getMonth() + 1).padStart(2, "0");
  const day = String(istDate.getDate()).padStart(2, "0");
  const hours = String(istDate.getHours()).padStart(2, "0");
  const minutes = String(istDate.getMinutes()).padStart(2, "0");
  const seconds = String(istDate.getSeconds()).padStart(2, "0");
  const milliseconds = String(istDate.getMilliseconds()).padStart(3, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}00`;
}

export function getTimeDifferenceInSeconds(time1, time2) {
  const ts1 = getTimeStamp(time1);
  const ts2 = getTimeStamp(time2);

  const differenceInMiliSeconds = Math.abs(ts1 - ts2);
  return Math.floor(differenceInMiliSeconds / 1000);
}

export function getTimeDifference(time1, time2) {
  const totalSeconds = getTimeDifferenceInSeconds(time1, time2);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, totalSeconds };
}

export function getCurrentIstTimeStamp() {
  const cleanString = getIstDateTime().slice(0, 23);
  return new Date(cleanString).getTime();
}

export function getTimeStamp(timeString) {
  const cleanString = timeString.slice(0, 23);
  return new Date(cleanString).getTime();
}
/**
 * Convert Unix timestamp to IST datetime string
 */
const unixToIstDateTime = (unixTimestamp) => {
  const date = new Date(unixTimestamp * 1000);
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60000;
  const istDate = new Date(utcTime + 5.5 * 60 * 60 * 1000);

  const year = istDate.getFullYear();
  const month = String(istDate.getMonth() + 1).padStart(2, "0");
  const day = String(istDate.getDate()).padStart(2, "0");
  const hours = String(istDate.getHours()).padStart(2, "0");
  const minutes = String(istDate.getMinutes()).padStart(2, "0");
  const seconds = String(istDate.getSeconds()).padStart(2, "0");
  const milliseconds = String(istDate.getMilliseconds()).padStart(3, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}00`;
};

/**
 * Add seconds to IST datetime and return new IST datetime string
 */
const addSecondsToIstTime = (secondsToAdd) => {
  const currentTimestamp = getCurrentIstTimeStamp();
  const newTimestamp = currentTimestamp + secondsToAdd * 1000;

  const date = new Date(newTimestamp);
  const utcTime = date.getTime() + date.getTimezoneOffset() * 60000;
  const istDate = new Date(utcTime + 5.5 * 60 * 60 * 1000);

  const year = istDate.getFullYear();
  const month = String(istDate.getMonth() + 1).padStart(2, "0");
  const day = String(istDate.getDate()).padStart(2, "0");
  const hours = String(istDate.getHours()).padStart(2, "0");
  const minutes = String(istDate.getMinutes()).padStart(2, "0");
  const seconds = String(istDate.getSeconds()).padStart(2, "0");
  const milliseconds = String(istDate.getMilliseconds()).padStart(3, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}00`;
};
