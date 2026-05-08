import { initDB, persist } from './database';

// Include username so identical passwords hash differently across accounts
async function hashPassword(username: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`${username}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function signUp(
  username: string,
  password: string
): Promise<{ ok: true; userId: number } | { ok: false; error: string }> {
  const db = await initDB();
  const existing = db.exec('SELECT id FROM users WHERE username = ?', [username]);
  if (existing.length > 0 && existing[0].values.length > 0) {
    return { ok: false, error: 'Username already taken' };
  }
  const hash = await hashPassword(username, password);
  db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);
  persist(db);
  const result = db.exec('SELECT id FROM users WHERE username = ?', [username]);
  const userId = result[0].values[0][0] as number;
  return { ok: true, userId };
}

export async function signIn(
  username: string,
  password: string
): Promise<{ ok: true; userId: number } | { ok: false; error: string }> {
  const db = await initDB();
  const hash = await hashPassword(username, password);
  const result = db.exec(
    'SELECT id FROM users WHERE username = ? AND password = ?',
    [username, hash]
  );
  if (result.length === 0 || result[0].values.length === 0) {
    return { ok: false, error: 'Invalid username or password' };
  }
  const userId = result[0].values[0][0] as number;
  return { ok: true, userId };
}

export async function saveScore(userId: number, score: number): Promise<void> {
  const db = await initDB();
  db.run('INSERT INTO scores (user_id, score, played_at) VALUES (?, ?, ?)', [
    userId,
    score,
    new Date().toISOString(),
  ]);
  persist(db);
}

export async function getScores(
  userId: number
): Promise<{ score: number; played_at: string }[]> {
  const db = await initDB();
  const result = db.exec(
    'SELECT score, played_at FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 10',
    [userId]
  );
  if (result.length === 0) return [];
  return result[0].values.map(row => ({
    score: row[0] as number,
    played_at: row[1] as string,
  }));
}
