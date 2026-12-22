const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
/** 72 -> "1 minute", 20 -> "20 seconds". */
export const spokenTime = seconds => {
  if (seconds < 1) return 'less than a second';
  return seconds < 60 ? plural(Math.round(seconds), 'second') : plural(Math.round(seconds / 60), 'minute');
};
