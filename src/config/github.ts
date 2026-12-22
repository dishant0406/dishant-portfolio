// Small pictures in public/images/stickers, made once from the trazo-stickers package (MIT).
export const githubRepoStickers = [
  "sun-burst",
  "solid-star",
  "starfish",
  "lightning-bolt",
  "flower-red",
  "six-star",
  "pink-dino",
  "flower-yellow",
  "red-crab",
  "spiral",
  "asterisk",
  "star-outline",
].map((name) => `/images/stickers/${name}.webp`);

export const githubSectionConfig = {
  calendarLabel: "Daily GitHub contributions",
  minWeeks: 57,
  keyboardHint:
    "Use arrow keys to explore days. Left and right move by week. Home and End move to the first and last week in a row. Control Home and Control End move to the first and last day.",
  less: "Less",
  more: "More",
  legend: "0, 1, 2, 3, 4+ contributions",
  unavailable: "No data",
  contribution: "contribution",
  contributions: "contributions",
  newRepository: "New repo",
  newRepositories: "New repos",
  star: "star",
  stars: "stars",
  weekdays: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
} as const;
