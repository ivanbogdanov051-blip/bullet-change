// The browser's own storage, for the website only (the Arena build swaps this file for "no storage", see tools/build-arena.mjs).
export const siteStore = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
};
