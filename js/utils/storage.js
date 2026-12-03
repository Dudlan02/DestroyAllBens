const STORAGE_KEY = 'destroyAllBensHighScores';

export function getHighScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHighScore(score, wave) {
  const scores = getHighScores();
  scores.push({
    score,
    wave,
    date: new Date().toLocaleDateString(),
  });
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 5);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(top));
  return top;
}

export function isHighScore(score) {
  const scores = getHighScores();
  if (scores.length < 5) return true;
  return score > scores[scores.length - 1].score;
}
