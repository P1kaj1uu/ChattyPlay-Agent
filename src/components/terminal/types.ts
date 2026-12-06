import type { SshCredentials } from './sshTypes';
import type { Terminal, SearchAddon } from "./vendor/runtime";
export type Handle = {
  terminal: Terminal;
  search: SearchAddon;
  fit: () => void;
};
export type Session = { id: number; title: string; ssh?: SshCredentials };
export const themes = {
  graphite: {
    background: "#191b20",
    foreground: "#d8dce5",
    cursor: "#b2c0aa",
    selectionBackground: "#46526b",
    black: "#252932",
    red: "#ec8d91",
    green: "#a8c68b",
    yellow: "#e4c88d",
    blue: "#91b8e4",
    magenta: "#c9a1dd",
    cyan: "#8ccac7",
    white: "#d8dce5",
  },
  midnight: {
    background: "#101827",
    foreground: "#c9d6ed",
    cursor: "#86b7ff",
    selectionBackground: "#344c73",
    green: "#9ad5b1",
    blue: "#86b7ff",
  },
  paper: {
    background: "#f1eee7",
    foreground: "#383a40",
    cursor: "#383a40",
    selectionBackground: "#cdd4df",
    green: "#477045",
    blue: "#356aab",
  },
};
export type Theme = keyof typeof themes;
