// Every image on the site that the owner can swap from /images.html.
// The id is used in the page markup as api/img?s=<id>; file is the built-in default.
// shape is the frame the image is shown in (images are cropped to fill it).
const SLOTS = [
  // Home page: work grid (the first three also appear in the hero stack)
  { id: "hurricanes-rebrand", file: "img/hurricanes-rebrand.png", page: "Home", label: "Cardiff Hurricanes Rebrand 2026", where: "Work grid (big tile) and hero", shape: "808/632" },
  { id: "welshbowl", file: "img/welshbowl.jpg", page: "Home", label: "Welshbowl", where: "Work grid and hero", shape: "808/632" },
  { id: "oakley-dukes", file: "img/oakley-dukes.png", page: "Home", label: "Oakley × The Dukes", where: "Work grid and hero", shape: "808/632" },
  { id: "superbowl-lx", file: "img/superbowl-lx.jpg", page: "Home", label: "Super Bowl LX Watch Party", where: "Work grid", shape: "808/632" },
  { id: "wales-2026", file: "img/wales-2026.png", page: "Home", label: "Wales Flag Football 2026", where: "Work grid", shape: "808/632" },
  { id: "matchday-poster", file: "img/matchday-poster.png", page: "Home", label: "Player Matchday Poster", where: "Work grid", shape: "808/632" },
  { id: "bobby-kamwa", file: "img/bobby-kamwa.jpg", page: "Home", label: "Bobby Kamwa", where: "Work grid", shape: "808/632" },
  { id: "hurricanes-away-kit", file: "img/hurricanes-away-kit.jpeg", page: "Home", label: "Hurricanes 2025 Away Kit", where: "Work grid", shape: "808/632" },
  { id: "dukes-annual", file: "img/dukes-annual.png", page: "Home", label: "The Dukes Annual 2025", where: "Work grid", shape: "808/632" },
  { id: "dukes-speedster", file: "img/dukes-speedster.png", page: "Home", label: "Speedster Title Race", where: "Work grid", shape: "808/632" },
  { id: "bears-camp", file: "img/bears-camp.png", page: "Home", label: "Chicago Bears Flag Camp", where: "Work grid", shape: "808/632" },
  // Behind BRK page
  { id: "portrait", file: "img/me/p-0614.jpg", page: "Behind BRK", label: "Portrait", where: "Top of the page", shape: "4/5" },
  { id: "tournament-day", file: "img/me/p-0927.jpg", page: "Behind BRK", label: "Tournament day", where: "Photo strip (large) and the partnerships panel", shape: "4/5" },
  { id: "bourke-13", file: "img/me/p-1022.jpg", page: "Behind BRK", label: "Bourke 13", where: "Photo strip", shape: "4/5" },
  { id: "in-play", file: "img/me/p-0926.jpg", page: "Behind BRK", label: "In play", where: "Photo strip", shape: "4/5" },
  { id: "call-up", file: "img/call-up.png", page: "Behind BRK", label: "Ireland call-up", where: "Photo strip (wide)", shape: "808/632" }
];

const BY_ID = Object.fromEntries(SLOTS.map(s => [s.id, s]));
const key = id => "brk:img:" + id;   // hash: type, data (base64), updatedAt
const META = "brk:img:meta";          // hash: id -> JSON { type, bytes, updatedAt }

module.exports = { SLOTS, BY_ID, key, META };
