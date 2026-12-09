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
  price: number;
  perks: string[];
};

export const ranks: Rank[] = [
  {
    id: "vip",
    name: "VIP",
    price: 150,
    color: "#4ade80",
    perks: [
      "Cosmetic VIP rank identity",
      "VIP prefix and Discord role, where enabled",
    ],
  },
  {
    id: "vip-plus",
    name: "VIP+",
    price: 300,
    color: "#2dd4bf",
    badge: "Includes all VIP perks",
    perks: [
      "Everything in VIP",
      "Cosmetic VIP+ rank identity",
      "Custom chat colour, where enabled",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    price: 500,
    color: "#f2c14e",
    badge: "Top rank",
    featured: true,
    perks: [
      "Everything in VIP+",
      "Cosmetic Elite rank identity",
      "Custom name colour and suffix, where enabled",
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
