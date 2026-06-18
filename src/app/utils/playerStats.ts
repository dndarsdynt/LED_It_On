const STATS_KEY = 'led_player_stats_v2';

export const MAX_LIVES = 3;
export const MAX_STARS = 3;
export const SCORE_PER_STAR = 100;

export interface LevelAttempt {
  userId: string;
  username: string;
  displayName: string;
  levelId: string;
  levelTitle: string;
  levelIndex: number;
  completed: boolean;
  attempts: number;
  lives: number;      // remaining lives (0-3)
  stars: number;      // earned stars (0-3)
  score: number;      // stars * SCORE_PER_STAR
  completedAt?: string;
  startedAt: string;
}

export interface PlayerStats {
  userId: string;
  username: string;
  displayName: string;
  totalScore: number;
  totalStars: number;
  totalLevelsCompleted: number;
  totalAttempts: number;
  totalPlayTime: number;
  lastPlayedAt: string;
  levels: LevelAttempt[];
}

export interface GlobalStats {
  totalPlayers: number;
  totalSessions: number;
  totalCompletions: number;
  levelStats: {
    levelId: string;
    levelTitle: string;
    levelIndex: number;
    timesPlayed: number;
    timesCompleted: number;
    avgStars: number;
    avgScore: number;
  }[];
  recentActivity: LevelAttempt[];
  playerRankings: {
    rank: number;
    userId: string;
    displayName: string;
    username: string;
    totalScore: number;
    totalStars: number;
    levelsCompleted: number;
    attempts: number;
  }[];
}

function getAllStats(): PlayerStats[] {
  try {
    const stored = localStorage.getItem(STATS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveAllStats(stats: PlayerStats[]): void {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function getPlayerStats(userId: string): PlayerStats | null {
  const all = getAllStats();
  return all.find(s => s.userId === userId) ?? null;
}

export function getPlayerRank(userId: string): number {
  const all = getAllStats();
  const sorted = all
    .filter(s => s.totalScore > 0)
    .sort((a, b) => b.totalScore - a.totalScore || a.totalAttempts - b.totalAttempts);
  const idx = sorted.findIndex(s => s.userId === userId);
  return idx >= 0 ? idx + 1 : sorted.length + 1;
}

export function getOrCreatePlayer(
  userId: string, username: string, displayName: string
): PlayerStats {
  const all = getAllStats();
  let player = all.find(s => s.userId === userId);
  if (!player) {
    player = {
      userId, username, displayName,
      totalScore: 0, totalStars: 0,
      totalLevelsCompleted: 0, totalAttempts: 0,
      totalPlayTime: 0, lastPlayedAt: new Date().toISOString(),
      levels: [],
    };
    all.push(player);
    saveAllStats(all);
  }
  return player;
}

export function recordLevelStart(
  userId: string, username: string, displayName: string,
  levelId: string, levelTitle: string, levelIndex: number
): void {
  const all = getAllStats();
  let player = all.find(s => s.userId === userId);
  if (!player) {
    player = {
      userId, username, displayName,
      totalScore: 0, totalStars: 0,
      totalLevelsCompleted: 0, totalAttempts: 0,
      totalPlayTime: 0, lastPlayedAt: new Date().toISOString(),
      levels: [],
    };
    all.push(player);
  }
  player.lastPlayedAt = new Date().toISOString();
  player.totalPlayTime += 1;
  player.totalAttempts += 1;

  // Only create a new level entry if it doesn't exist OR if the player hasn't completed it yet
  let level = player.levels.find(l => l.levelId === levelId);
  if (!level) {
    level = {
      userId, username, displayName,
      levelId, levelTitle, levelIndex,
      completed: false, attempts: 0,
      lives: MAX_LIVES, stars: MAX_STARS, score: 0,
      startedAt: new Date().toISOString(),
    };
    player.levels.push(level);
  }
  level.attempts += 1;
  // Reset lives and stars for a new attempt if not yet completed
  if (!level.completed) {
    level.lives = MAX_LIVES;
    level.stars = MAX_STARS;
    level.score = 0;
  }

  saveAllStats(all);
}

export function recordWrongAnswer(userId: string, levelId: string): { lives: number; stars: number } {
  const all = getAllStats();
  const player = all.find(s => s.userId === userId);
  if (!player) return { lives: MAX_LIVES - 1, stars: MAX_STARS - 1 };

  const level = player.levels.find(l => l.levelId === levelId);
  if (!level) return { lives: MAX_LIVES - 1, stars: MAX_STARS - 1 };

  level.lives = Math.max(0, level.lives - 1);
  level.stars = Math.max(0, level.stars - 1);
  level.score = level.stars * SCORE_PER_STAR;

  saveAllStats(all);
  return { lives: level.lives, stars: level.stars };
}

export function recordLevelComplete(
  userId: string, levelId: string, currentStars: number
): number {
  const all = getAllStats();
  const player = all.find(s => s.userId === userId);
  if (!player) return 0;

  const level = player.levels.find(l => l.levelId === levelId);
  if (!level) return 0;

  const finalStars = Math.max(0, Math.min(MAX_STARS, currentStars));
  const score = finalStars * SCORE_PER_STAR;

  if (!level.completed) {
    level.completed = true;
    level.completedAt = new Date().toISOString();
    level.stars = finalStars;
    level.score = score;
    player.totalLevelsCompleted += 1;
    player.totalStars += finalStars;
    player.totalScore += score;
  } else {
    // If replaying and getting better score
    if (score > level.score) {
      const diff = score - level.score;
      const starDiff = finalStars - level.stars;
      level.stars = finalStars;
      level.score = score;
      player.totalScore += diff;
      player.totalStars += starDiff;
    }
  }

  saveAllStats(all);
  return score;
}

export function getGlobalStats(): GlobalStats {
  const all = getAllStats();

  const levelMap = new Map<string, {
    levelId: string; levelTitle: string; levelIndex: number;
    played: number; completed: number; totalStars: number; totalScore: number;
  }>();
  const recentActivity: LevelAttempt[] = [];

  for (const player of all) {
    for (const level of player.levels) {
      const existing = levelMap.get(level.levelId);
      if (existing) {
        existing.played += 1;
        existing.completed += level.completed ? 1 : 0;
        existing.totalStars += level.stars;
        existing.totalScore += level.score;
      } else {
        levelMap.set(level.levelId, {
          levelId: level.levelId, levelTitle: level.levelTitle, levelIndex: level.levelIndex,
          played: 1, completed: level.completed ? 1 : 0,
          totalStars: level.stars, totalScore: level.score,
        });
      }
      recentActivity.push(level);
    }
  }

  const levelStats = Array.from(levelMap.values()).map(l => ({
    levelId: l.levelId, levelTitle: l.levelTitle, levelIndex: l.levelIndex,
    timesPlayed: l.played, timesCompleted: l.completed,
    avgStars: l.completed > 0 ? Math.round((l.totalStars / l.completed) * 10) / 10 : 0,
    avgScore: l.completed > 0 ? Math.round(l.totalScore / l.completed) : 0,
  }));

  const playerRankings = all
    .map(p => ({
      rank: 0,
      userId: p.userId, displayName: p.displayName, username: p.username,
      totalScore: p.totalScore, totalStars: p.totalStars,
      levelsCompleted: p.totalLevelsCompleted, attempts: p.totalAttempts,
    }))
    .sort((a, b) => b.totalScore - a.totalScore || a.attempts - b.attempts)
    .map((p, idx) => ({ ...p, rank: idx + 1 }));

  recentActivity.sort((a, b) => {
    const aTime = a.completedAt || a.startedAt;
    const bTime = b.completedAt || b.startedAt;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });

  return {
    totalPlayers: all.length,
    totalSessions: all.reduce((sum, p) => sum + Math.round(p.totalPlayTime), 0),
    totalCompletions: all.reduce((sum, p) => sum + p.totalLevelsCompleted, 0),
    levelStats,
    recentActivity: recentActivity.slice(0, 20),
    playerRankings,
  };
}

export function isCategoryCompleted(userId: string, questionIds: string[]): boolean {
  if (questionIds.length === 0) return false;
  const stats = getPlayerStats(userId);
  if (!stats) return false;
  return questionIds.every(qid => {
    const lvl = stats.levels.find(l => l.levelId === qid);
    return lvl?.completed === true;
  });
}

export function getCategoryProgress(userId: string, questionIds: string[]): { completed: number; total: number } {
  const stats = getPlayerStats(userId);
  if (!stats || questionIds.length === 0) return { completed: 0, total: questionIds.length };
  const completed = questionIds.filter(qid => {
    const lvl = stats.levels.find(l => l.levelId === qid);
    return lvl?.completed === true;
  }).length;
  return { completed, total: questionIds.length };
}
