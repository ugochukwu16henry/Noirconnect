const KEY = "noir_age_ok";
export const isAgeVerified = () =>
  typeof window !== "undefined" && window.localStorage.getItem(KEY) === "1";
export const setAgeVerified = () => {
  if (typeof window !== "undefined") window.localStorage.setItem(KEY, "1");
};
