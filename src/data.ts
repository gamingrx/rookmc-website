export type LBRow = {
  name: string;
  tag: string;
  tier?: string;
  kills: number;
  wins: number;
  streak: number;
  kdr: number;
  elo: number;
  uuid?: string;
  trend: "up" | "down" | "same";
};

export const leaderboard: LBRow[] = [
  { name: "Vexil", tag: "ROOK", kills: 41208, wins: 1876, streak: 47, elo: 2200, kdr: 8.94, trend: "same" },
  { name: "Kryo", tag: "NOVA", kills: 36917, wins: 2011, streak: 38, elo: 2140, kdr: 7.62, trend: "up" },
  { name: "Sahat", tag: "VOID", kills: 33455, wins: 1654, streak: 29, elo: 2050, kdr: 7.11, trend: "down" },
  { name: "Nyx", tag: "FLX", kills: 31002, wins: 1498, streak: 24, elo: 1980, kdr: 6.87, trend: "up" },
  { name: "Frozt", tag: "ECHO", kills: 28774, wins: 1377, streak: 19, elo: 1920, kdr: 6.22, trend: "up" },
  { name: "Ryn", tag: "SGE", kills: 25419, wins: 1290, streak: 17, elo: 1870, kdr: 5.98, trend: "down" },
  { name: "Mute", tag: "AST", kills: 23871, wins: 1188, streak: 15, elo: 1810, kdr: 5.64, trend: "same" },
  { name: "Dusk", tag: "GRV", kills: 21240, wins: 1094, streak: 13, elo: 1750, kdr: 5.21, trend: "up" },
  { name: "Aether", tag: "PRM", kills: 19877, wins: 1021, streak: 11, elo: 1690, kdr: 4.95, trend: "down" },
  { name: "Kilo", tag: "MX", kills: 17502, wins: 940, streak: 9, elo: 1640, kdr: 4.61, trend: "up" },
  { name: "Sova", tag: "92", kills: 15288, wins: 861, streak: 7, elo: 1590, kdr: 4.32, trend: "same" },
  { name: "Jinx", tag: "LT", kills: 13007, wins: 802, streak: 5, elo: 1530, kdr: 3.97, trend: "down" },
];

export const lbTabs = [
  { id: "elo", label: "Elo" },
  { id: "kills", label: "Kills" },
  { id: "wins", label: "Wins" },
  { id: "streak", label: "Win Streak" },
  { id: "kdr", label: "KDR" },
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
export const SERVER_IP = import.meta.env.VITE_SERVER_ADDRESS || "play.rookmc.top";
export const SERVER_IP_BEDROCK = import.meta.env.VITE_BEDROCK_ADDRESS || `${SERVER_IP}:5012`;

export const serverIps = [
  { label: "Java", ip: SERVER_IP },
  { label: "Bedrock", ip: SERVER_IP_BEDROCK },
] as const;

export const ladders = [
  { id: "overall", label: "Overall" },
  { id: "sword", label: "Sword" },
  { id: "axe", label: "Axe" },
  { id: "archer", label: "Archer" },
  { id: "crystal", label: "Crystal" },
  { id: "tntcart", label: "Cart" },
  { id: "mace", label: "Mace" },
  { id: "spearmace", label: "SpearMace" },
  { id: "spearelytra", label: "SpearElytra" },
  { id: "builduhc", label: "BuildUHC" },
  { id: "diamondpotion", label: "DiamondPotion" },
  { id: "netheritepotion", label: "NetheritePotion" },
] as const;
