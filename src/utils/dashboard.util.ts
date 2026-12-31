// Highest event count plus the gap to the second-highest; with no second-highest
// (one event, or a tie at the top) the highest count alone is used
export const estimateVolunteers = (
  highest: number | null | undefined,
  secondHighest: number | null | undefined,
): number => {
  const top = Number(highest ?? 0);
  if (secondHighest == null) return top;

  return top + (top - Number(secondHighest));
};
