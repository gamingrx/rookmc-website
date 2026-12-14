export type LBRow = {
  name: string;
  tag: string;
  tier?: string;
  kills: number;
  wins: number;
  streak: number;
  kdr: number;
  elo: number;
  playtimeSeconds?: number;
  uuid?: string;
  skinUrl?: string | null;
  trend: "up" | "down" | "same";
};

export const lbTabs = [
  { id: "elo", label: "Elo" },
  { id: "kills", label: "Kills" },
  { id: "wins", label: "Wins" },
  { id: "streak", label: "Win Streak" },
  { id: "kdr", label: "KDR" },
  { id: "playtimeSeconds", label: "Playtime" },
] as const;

export type Rank = {
  id: string;
  name: string;
  color: string;
  badge?: string;
  featured?: boolean;
  price: string;
  perks: string[];
};

export const ranks: Rank[] = [
  {
    id: "vip",
    name: "VIP",
    price: "FREE",
    color: "#4ade80",
    badge: "Free rank",
    perks: [
      "Free by joining the official RookMC Discord",
      "Party member limit: 4",
      "VIP prefix",
    ],
  },
  {
    id: "vip-plus",
    name: "VIP+",
    price: "FREE",
    color: "#2dd4bf",
    badge: "Unlock with a badge",
    perks: [
      "Automatically applied when you unlock an eligible badge",
      "Everything in VIP",
      "Party member limit: 6",
      "Leather armour",
      "1 shield preset",
      "VIP+ prefix",
    ],
  },
  {
    id: "mvp",
    name: "MVP",
    price: "৳150 / month",
    color: "#60a5fa",
    badge: "Paid rank",
    perks: [
      "Everything in VIP+",
      "Party member limit: 8",
      "Leather, Gold, Iron and Diamond armour trims",
      "9 shield presets",
      "2 offhand items",
      "5 death effects",
      "2 saved kit layouts",
      "Special Discord role",
    ],
  },
  {
    id: "mvp-plus",
    name: "MVP+",
    price: "৳300 / month",
    color: "#f2c14e",
    badge: "Premium rank",
    featured: true,
    perks: [
      "Everything in MVP",
      "Party member limit: 12",
      "All armour trim types",
      "All shield presets and offhand items",
      "All kill effects",
      "Custom chat colour",
      "4 saved kit layouts",
      "Custom name colour and suffix",
      "Access to all cosmetics sections",
      "Early access to future cosmetics",
      "Special Discord role and Discord support",
    ],
  },
];

export const modes = [
  "Nodebuff",
  "Sumo",
  "Build UHC",
  "Practice",
  "HCF",
  "Gapple",
  "Combo",
  "Skywars",
  "KOTH",
  "Duels",
];

export const DISCORD_URL = "https://discord.rookmc.top";
export const STORE_URL = "https://store.rookmc.top";
export const SERVER_IP =
  import.meta.env.VITE_SERVER_ADDRESS || "play.rookmc.top";

export const ladders = [
  { id: "overall", label: "Overall" },
  { id: "sword", label: "Sword" },
  { id: "axe", label: "Axe" },
  { id: "archer", label: "Archer" },
  { id: "builduhc", label: "BuildUHC" },
  { id: "tntcart", label: "Cart" },
  { id: "creeper", label: "Creeper" },
  { id: "crystal", label: "Crystal" },
  { id: "diamondpotion", label: "DiamondPotion" },
  { id: "mace", label: "Mace" },
  { id: "netheritepotion", label: "NetheritePotion" },
  { id: "smpkit", label: "Smpkit" },
  { id: "spearelytra", label: "SpearElytra" },
  { id: "spearmace", label: "SpearMace" },
  { id: "spleef", label: "Spleef" },
  { id: "sumo", label: "Sumo" },
] as const;
