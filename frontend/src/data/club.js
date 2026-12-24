// Everything shown on the homepage lives here. Replace the [placeholders].
export const club = {
  name: "Himalayan Sports Academy",
  tagline: "Rise Higher",
  intro: "[Two lines about your club: where you play and what you stand for.]",
  about: "[Your club's story: when it started, who it trains and what you want to achieve.]",
  values: ["Discipline", "Teamwork", "Excellence"],
  email: "[your email]",
  phone: "[your phone number]",
  address: "[your ground or office address]",
  instagram: "", // full link, e.g. https://www.instagram.com/yourclub
  youtube: "",   // full link to your channel
  videos: [],    // YouTube video IDs, e.g. ["abc123XYZ00"]
  logo: "", // e.g. "/logo.png" (file in frontend/public)
  partners: ["[Partner 1]", "[Partner 2]", "[Partner 3]"],
};

// Shown on the Jersey, Membership and Registration pages
export const jerseys = [
  { name: "Home jersey", price: "[Price]", image: "" }, // image: e.g. "/jersey-home.jpg" (file in frontend/public)
  { name: "Away jersey", price: "[Price]", image: "" },
  { name: "Training jersey", price: "[Price]", image: "" },
];

export const plans = [
  { name: "Supporter", price: "[Price]", perks: ["[Benefit 1]", "[Benefit 2]"] },
  { name: "Member", price: "[Price]", perks: ["[Benefit 1]", "[Benefit 2]", "[Benefit 3]"] },
];

export const roles = ["Player trial", "Matchday volunteer", "Press accreditation", "Coach"];

// date format: "2027-01-10T16:00". Add score (e.g. "2-1") once a match is played.
export const matches = [
  { date: "", opponent: "[Opponent 1]", venue: "[Venue]", competition: "[Competition]", score: "" },
  { date: "", opponent: "[Opponent 2]", venue: "[Venue]", competition: "[Competition]", score: "" },
  { date: "", opponent: "[Opponent 3]", venue: "[Venue]", competition: "[Competition]", score: "" },
];
