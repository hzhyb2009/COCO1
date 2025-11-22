
export enum GamePhase {
  MENU = 'MENU',
  INTRO = 'INTRO',
  PREPARATION = 'PREPARATION',
  BATTLE = 'BATTLE',
  ROUND_OVER = 'ROUND_OVER',
  VICTORY = 'VICTORY',
  GAME_OVER = 'GAME_OVER',
  STORY_EVENT = 'STORY_EVENT'
}

export enum Difficulty {
  EASY = 'EASY',
  HARD = 'HARD'
}

export enum UnitClass {
  WARRIOR = '战士', // Xiao Hu
  MAGE = '法师',    // Ke Wen
  TANK = '坦克',    // TC
  ARCHER = '射手',  // Zhu Ge Liang
  MINION = '杂兵'
}

export interface UnitStats {
  maxHp: number;
  attack: number;
  defense: number;
  range: number; // 1 for melee
  attackSpeed: number; // attacks per second (approx)
  manaMax: number;
}

export interface Unit {
  id: string;
  templateId: string;
  name: string;
  unitClass: UnitClass;
  traits: string[]; // Synergies like 'Warrior', 'Couple', etc.
  level: number; // Star level 1-3
  stats: UnitStats;
  baseStats: UnitStats; // Base stats before temporary buffs
  currentHp: number;
  currentMana: number;
  position: { x: number; y: number } | null; // null if on bench
  isEnemy: boolean;
  avatar: string;
  description: string;
  skillName: string;
  cost: number;
  // Animation states
  actionState?: 'idle' | 'attack' | 'hit' | 'skill';
  actionId?: number;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
}

export interface StoryMoment {
  speaker: string;
  text: string;
}

export interface LiteratureData {
  title: string;
  author: string;
  content: string;
  desc: string;
}

export interface SynergyDef {
  id: string;
  name: string;
  description: string;
  icon: string; // Emoji or lucide icon name
  breakpoints: {
    count: number;
    effectDesc: string;
    apply: (stats: UnitStats) => UnitStats;
  }[];
}
