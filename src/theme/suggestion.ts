export const suggestionColor = '#9276cf' as const;
export const suggestionPath = 'M12 3 21 12 12 21 3 12Z';
export const suggestionSvg = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path d="${suggestionPath}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
