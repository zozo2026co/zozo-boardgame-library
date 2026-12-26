// Relations are catalog metadata, not copies of the user's collection.
const series = {
  haenyeo: ['candidate-42'],
  'terraforming-mars': ['candidate-88', 'candidate-3', 'candidate-2', 'terraforming-mars-amazonis'],
};
export function getOwnedExpansions(id, games) {
  return (series[id] || []).map(key => games.find(g => g.id === key)).filter(Boolean);
}
export function getOwnedBase(id, games) {
  const base = Object.keys(series).find(key => series[key].includes(id));
  return games.find(g => g.id === base) || null;
}
