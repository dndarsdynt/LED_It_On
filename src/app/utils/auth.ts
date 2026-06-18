export type UserRole = 'builder' | 'player';

export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

interface StoredUser extends User {
  password: string;
}

const USERS_KEY = 'led_users';
const SESSION_KEY = 'led_session';
const SEEDED_KEY = 'led_users_seeded_v3';

const DEFAULT_USERS: StoredUser[] = [
  {
    id: 'user-admin-1',
    username: 'admin',
    email: 'admin@lediton.com',
    password: 'admin123',
    displayName: 'Administrator',
    role: 'builder',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-player-1',
    username: 'player',
    email: 'player@lediton.com',
    password: 'player123',
    displayName: 'Pemain',
    role: 'player',
    createdAt: new Date().toISOString(),
  },
];

function seedUsers(): void {
  if (localStorage.getItem(SEEDED_KEY)) return;
  // Force re-seed with new schema
  localStorage.removeItem(USERS_KEY);
  localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  localStorage.setItem(SEEDED_KEY, '1');
}

function getUsers(): StoredUser[] {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function login(username: string, password: string): User | null {
  seedUsers();
  const users = getUsers();
  const user = users.find(
    u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );
  if (user) {
    const { password: _, ...safeUser } = user;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  }
  return null;
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): User | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function register(username: string, password: string, email: string, displayName: string): User | null {
  seedUsers();
  const users = getUsers();
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    return null; // username already taken
  }
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    return null; // email already taken
  }
  const newUser: StoredUser = {
    id: `user-${Date.now()}`,
    username,
    email,
    password,
    displayName,
    role: 'player',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);
  const { password: _, ...safeUser } = newUser;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
  return safeUser;
}

export function getAllPlayers(): User[] {
  seedUsers();
  return getUsers().map(({ password: _, ...u }) => u);
}

export function getAllUsersFull(): StoredUser[] {
  seedUsers();
  return getUsers();
}

export function deleteUser(id: string): void {
  const users = getUsers().filter(u => u.id !== id);
  saveUsers(users);
}
