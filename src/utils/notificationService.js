let notifyFn;

export const setNotifier = (fn) => {
  notifyFn = fn;
};

export const notify = (message, type) => {
  notifyFn?.(message, type);
};
