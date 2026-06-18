import { LevelCategory } from '../types/circuit';

const STORAGE_KEY = 'led_categories';
const SEEDED_KEY = 'led_categories_seeded_v1';

const DEFAULT_CATEGORIES: LevelCategory[] = [
  {
    id: 'cat-default-1',
    name: 'Level 1',
    description: 'Soal-soal dasar dan sederhana',
    order: 1,
    questionIds: ['default-1'],
  },
  {
    id: 'cat-default-2',
    name: 'Level 2',
    description: 'Soal-soal menengah dengan gerbang logika',
    order: 2,
    questionIds: ['default-2'],
  },
];

function seedDefaults(): void {
  if (localStorage.getItem(SEEDED_KEY)) return;
  // Read directly from localStorage to avoid infinite recursion with getCategories()
  let existing: LevelCategory[] = [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    existing = stored ? JSON.parse(stored) : [];
  } catch { /* ignore */ }
  if (existing.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
  }
  localStorage.setItem(SEEDED_KEY, '1');
}

export function getCategories(): LevelCategory[] {
  seedDefaults();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const categories: LevelCategory[] = stored ? JSON.parse(stored) : [];
    return categories.sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

export function saveCategory(category: LevelCategory): void {
  const categories = getCategories();
  const idx = categories.findIndex(c => c.id === category.id);
  if (idx >= 0) {
    categories[idx] = category;
  } else {
    categories.push(category);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
}

export function deleteCategory(id: string): void {
  const categories = getCategories().filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
}

export function getCategoryById(id: string): LevelCategory | undefined {
  return getCategories().find(c => c.id === id);
}

export function getNextCategoryOrder(): number {
  const categories = getCategories();
  if (categories.length === 0) return 1;
  return Math.max(...categories.map(c => c.order)) + 1;
}

export function addQuestionToCategory(categoryId: string, questionId: string): void {
  const categories = getCategories();
  const cat = categories.find(c => c.id === categoryId);
  if (cat && !cat.questionIds.includes(questionId)) {
    cat.questionIds.push(questionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  }
}

export function removeQuestionFromCategory(categoryId: string, questionId: string): void {
  const categories = getCategories();
  const cat = categories.find(c => c.id === categoryId);
  if (cat) {
    cat.questionIds = cat.questionIds.filter(id => id !== questionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  }
}

export function removeQuestionFromAllCategories(questionId: string): void {
  const categories = getCategories();
  let changed = false;
  for (const cat of categories) {
    const len = cat.questionIds.length;
    cat.questionIds = cat.questionIds.filter(id => id !== questionId);
    if (cat.questionIds.length !== len) changed = true;
  }
  if (changed) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  }
}

export function getUnassignedQuestionIds(): string[] {
  const categories = getCategories();
  const allAssigned = new Set<string>();
  for (const cat of categories) {
    for (const qid of cat.questionIds) {
      allAssigned.add(qid);
    }
  }
  return Array.from(allAssigned);
}
