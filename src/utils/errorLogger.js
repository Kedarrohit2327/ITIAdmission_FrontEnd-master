import { saveLogToFile } from "./fileLogger";

export const logError = async (error, info) => {
  const log = {
    message: error?.message || error,
    stack: error?.stack,
    info,
    time: new Date().toISOString(),
    url: window.location.href,
    time: new Date(),
  };

  try {
    // await fetch("/api/log/client-error", {
    //   method: "POST",
    //   headers: {
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify(log),
    // });
  } catch {
    console.error("Logged Error:", log);

    //   // Save local file
    //   saveLogToFile(log);
  }
};
