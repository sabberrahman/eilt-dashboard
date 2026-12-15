// Profile sample data.

export type Profile = {
  avatar: number;
  name: string;
  title: string;
  email: string;
  phone: string;
  timezone: string;
  start: string;
  end: string;
  days: number[];
};

export const PROFILE: Profile = {
  avatar: 3,
  name: "Jane Moore",
  title: "Head of Revenue",
  email: "jane@locally.inc",
  phone: "+1 415 555 0134",
  timezone: "America/Los_Angeles",
  start: "09:00",
  end: "17:30",
  days: [1, 2, 3, 4, 5],
};

/** Avatar choices: avatar-NN gradients. */
export const AVATARS = [3, 6, 10, 15, 19, 23, 28, 29];

export const TIME_ZONES = [
  { value: "America/Los_Angeles", label: "Pacific Time (US) · UTC−7" },
  { value: "America/New_York", label: "Eastern Time (US) · UTC−4" },
  { value: "Europe/London", label: "London · UTC+0" },
  { value: "Europe/Berlin", label: "Berlin · UTC+1" },
  { value: "Asia/Ho_Chi_Minh", label: "Ho Chi Minh City · UTC+7" },
  { value: "Asia/Singapore", label: "Singapore · UTC+8" },
  { value: "Australia/Sydney", label: "Sydney · UTC+11" },
];

/** Half-hour steps, 00:00 to 23:30. */
export const HALF_HOURS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
