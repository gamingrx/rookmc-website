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
  chat: { code: string; rankTag: string; player: string; message: string };
  perks: string[];
};

export const ranks: Rank[] = [
  {
    id: "vip",
    name: "VIP",
    color: "#4ade80",
    chat: { code: "LT5", rankTag: "[VIP]", player: "Leo", message: "anyone for a duel?" },
    perks: [
      "Party of up to 4 members",
      "Leather and gold armor trim effects",
      "5 shield presets",
      "1 offhand item",
      "2 death effects",
      "VIP prefix before your nametag",
      "VIP role in Discord",
    ],
  },
  {
    id: "vip-plus",
    name: "VIP+",
    color: "#2dd4bf",
    badge: "Includes all VIP perks",
    chat: { code: "HT4", rankTag: "[VIP+]", player: "Mia", message: "queue up for sword" },
    perks: [
      "Party of up to 8 players",
      "Iron and diamond armor trim effects",
      "9 shield presets in total",
      "2 offhand items",
      "7 kill effects",
      "/fly in the lobby",
      "VIP+ prefix",
      "Custom chat color",
      "2 saved kit layouts",
      "VIP+ role in Discord",
    ],
  },
  {
    id: "elite",
    name: "Elite",
    color: "#f2c14e",
    badge: "Top rank",
    featured: true,
    chat: { code: "LT2", rankTag: "ELITE ✦", player: "Rin", message: "gg, close fight" },
    perks: [
      "Everything in VIP+",
      "All cosmetics sections",
      "Early access to future cosmetics",
      "Party of 12 members in total",
      "4 saved kit layouts in total",
      "Custom name color and suffix",
      "Elite role in Discord",
      "Discord support",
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

export const chatMessages = [
  {
    name: "Kryo",
    color: "#b9f12c",
    time: "21:04",
    text: "just hit a 38 win streak on sumo. someone stop me",
  },
  {
    name: "Vexil",
    color: "#4cc9f0",
    time: "21:04",
    text: "gg. rematching you in the final tonight, no excuses",
  },
  {
    name: "Nyx",
    color: "#f2c14e",
    time: "21:05",
    text: "KOTH starts in 5 minutes, finals bracket is stacked",
  },
  {
    name: "Sahat",
    color: "#ff6b6b",
    time: "21:06",
    text: "upgraded to Elite for the cosmetics. zero regrets",
  },
  {
    name: "Ryn",
    color: "#a78bfa",
    time: "21:07",
    text: "anyone up for 2v2 practice? need a partner for the cup",
  },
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
