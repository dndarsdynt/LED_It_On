import { CircuitQuestion } from '../types/circuit';
import { getCategories, getCategoryById } from './categoryStorage';

const STORAGE_KEY = 'circuit_questions';
const SEEDED_KEY = 'circuit_seeded_v2';

const DEFAULT_QUESTIONS: CircuitQuestion[] = [
  {
    id: 'default-1',
    title: 'Saklar dan LED',
    questionText: 'Rangkaian paling sederhana: hubungkan satu saklar langsung ke LED. Jika saklar aktif, LED menyala.',
    correctCircuit: {
      components: [
        { id: 'sw-1', type: 'switch', x: 250, y: 300, label: 'A' },
        { id: 'led-1', type: 'led', x: 550, y: 300, label: 'LED1' },
      ],
      wires: [
        { from: 'sw-1', to: 'led-1', label: 'Kabel 1' },
      ],
    },
  },
  {
    id: 'default-2',
    title: 'Alarm Keamanan Laboratorium',
    questionText: 'Sebuah laboratorium memiliki alarm keamanan.\n\nAlarm berbunyi jika dua sensor utama mendeteksi aktivitas secara bersamaan. Namun alarm tidak boleh aktif saat mode pemeliharaan sedang berjalan. Selain itu, jika hanya satu sensor yang mendeteksi aktivitas, alarm juga harus berbunyi karena dianggap sebagai indikasi gangguan.\n\nGunakan gerbang AND, OR, NOT, dan XOR.',
    correctCircuit: {
      // Y = ((A AND B) AND NOT C) OR (A XOR B)
      // A=Sensor1, B=Sensor2, C=Maintenance
      components: [
        { id: 'd2-sa',   type: 'switch', x: 150, y: 180,  label: 'A'    },
        { id: 'd2-sb',   type: 'switch', x: 150, y: 330,  label: 'B'    },
        { id: 'd2-sc',   type: 'switch', x: 150, y: 560,  label: 'C'    },
        { id: 'd2-and1', type: 'and',   x: 380, y: 240,  label: 'AND1' },
        { id: 'd2-xor',  type: 'xor',   x: 380, y: 470,  label: 'XOR1' },
        { id: 'd2-not',  type: 'not',   x: 530, y: 560,  label: 'NOT1' },
        { id: 'd2-and2', type: 'and',   x: 640, y: 380,  label: 'AND2' },
        { id: 'd2-or',   type: 'or',    x: 860, y: 450,  label: 'OR1'  },
        { id: 'd2-led',  type: 'led',   x: 1060, y: 450, label: 'LED1' },
      ],
      wires: [
        { from: 'd2-sa',   to: 'd2-and1', label: 'Kabel 1' },
        { from: 'd2-sb',   to: 'd2-and1', label: 'Kabel 2' },
        { from: 'd2-sa',   to: 'd2-xor',  label: 'Kabel 3' },
        { from: 'd2-sb',   to: 'd2-xor',  label: 'Kabel 4' },
        { from: 'd2-sc',   to: 'd2-not',  label: 'Kabel 5' },
        { from: 'd2-and1', to: 'd2-and2', label: 'Kabel 6' },
        { from: 'd2-not',  to: 'd2-and2', label: 'Kabel 7' },
        { from: 'd2-and2', to: 'd2-or',   label: 'Kabel 8' },
        { from: 'd2-xor',  to: 'd2-or',   label: 'Kabel 9' },
        { from: 'd2-or',   to: 'd2-led',  label: 'Kabel 10' },
      ],
    },
  },
];

function seedDefaults(): void {
  if (localStorage.getItem(SEEDED_KEY)) return;
  const existing = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as CircuitQuestion[]; }
    catch { return [] as CircuitQuestion[]; }
  })();
  if (existing.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_QUESTIONS));
  }
  localStorage.setItem(SEEDED_KEY, '1');
}

export function getQuestions(): CircuitQuestion[] {
  seedDefaults();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading questions:', error);
    return [];
  }
}

export function saveQuestion(question: CircuitQuestion): void {
  try {
    const questions = getQuestions();
    const existingIndex = questions.findIndex(q => q.id === question.id);

    if (existingIndex >= 0) {
      questions[existingIndex] = question;
    } else {
      questions.push(question);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  } catch (error) {
    console.error('Error saving question:', error);
  }
}

export function deleteQuestion(id: string): void {
  try {
    const questions = getQuestions();
    const filtered = questions.filter(q => q.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting question:', error);
  }
}

export function getQuestionById(id: string): CircuitQuestion | undefined {
  return getQuestions().find(q => q.id === id);
}

export function getQuestionsByCategory(categoryId: string): CircuitQuestion[] {
  const all = getQuestions();
  const cat = getCategoryById(categoryId);
  if (!cat) return [];
  return cat.questionIds
    .map((qid: string) => all.find(q => q.id === qid))
    .filter((q: CircuitQuestion | undefined): q is CircuitQuestion => q !== undefined);
}

export function getUnassignedQuestions(): CircuitQuestion[] {
  const all = getQuestions();
  const categories = getCategories();
  const assignedIds = new Set<string>();
  for (const cat of categories) {
    for (const qid of cat.questionIds) {
      assignedIds.add(qid);
    }
  }
  return all.filter(q => !assignedIds.has(q.id));
}
