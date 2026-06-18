import { Material } from '../types/circuit';

const STORAGE_KEY = 'led_materials';
const SEEDED_KEY = 'led_materials_seeded_v1';

const DEFAULT_MATERIALS: Material[] = [
  {
    id: 'mat-default-1',
    title: 'Pengantar Rangkaian Digital',
    content: 'Rangkaian digital adalah sistem elektronik yang bekerja dengan dua nilai: 0 (OFF/FALSE) dan 1 (ON/TRUE). Rangkaian ini menggunakan komponen-komponen seperti saklar, gerbang logika, dan LED untuk memproses dan menampilkan informasi.\n\nRangkaian digital adalah dasar dari semua komputer modern, smartphone, dan perangkat elektronik digital lainnya!',
    order: 1,
  },
  {
    id: 'mat-default-2',
    title: 'Saklar (Switch)',
    content: 'Komponen input yang bisa dalam keadaan ON (1) atau OFF (0). Berfungsi sebagai sumber sinyal digital.\n\nContoh: Saklar A = ON, Saklar B = OFF',
    order: 2,
  },
  {
    id: 'mat-default-3',
    title: 'Gerbang AND',
    content: 'Menghasilkan output 1 hanya jika SEMUA input bernilai 1. Jika salah satu input 0, output akan 0.\n\nContoh: A=1 AND B=1 → Output=1 | A=1 AND B=0 → Output=0',
    order: 3,
  },
  {
    id: 'mat-default-4',
    title: 'Gerbang OR',
    content: 'Menghasilkan output 1 jika MINIMAL SATU input bernilai 1. Output 0 hanya jika semua input 0.\n\nContoh: A=1 OR B=0 → Output=1 | A=0 OR B=0 → Output=0',
    order: 4,
  },
  {
    id: 'mat-default-5',
    title: 'Gerbang NOT',
    content: 'Membalik nilai input. Jika input 1 maka output 0, dan sebaliknya. Disebut juga inverter.\n\nContoh: NOT(1) → 0 | NOT(0) → 1',
    order: 5,
  },
  {
    id: 'mat-default-6',
    title: 'Gerbang XOR',
    content: 'Menghasilkan output 1 jika input berbeda. Output 0 jika semua input sama (semua 0 atau semua 1).\n\nContoh: A=1 XOR B=0 → Output=1 | A=1 XOR B=1 → Output=0',
    order: 6,
  },
  {
    id: 'mat-default-7',
    title: 'LED (Output)',
    content: 'Komponen output yang menyala (ON) jika menerima sinyal 1, dan mati (OFF) jika menerima sinyal 0.\n\nContoh: Input=1 → LED menyala | Input=0 → LED mati',
    order: 7,
  },
];

function seedDefaults(): void {
  if (localStorage.getItem(SEEDED_KEY)) return;
  // Read directly from localStorage to avoid infinite recursion with getMaterials()
  let existing: Material[] = [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    existing = stored ? JSON.parse(stored) : [];
  } catch { /* ignore */ }
  if (existing.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MATERIALS));
  }
  localStorage.setItem(SEEDED_KEY, '1');
}

export function getMaterials(): Material[] {
  seedDefaults();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const materials: Material[] = stored ? JSON.parse(stored) : [];
    return materials.sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

export function saveMaterial(material: Material): void {
  const materials = getMaterials();
  const idx = materials.findIndex(m => m.id === material.id);
  if (idx >= 0) {
    materials[idx] = material;
  } else {
    materials.push(material);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
}

export function deleteMaterial(id: string): void {
  const materials = getMaterials().filter(m => m.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
}

export function getMaterialById(id: string): Material | undefined {
  return getMaterials().find(m => m.id === id);
}

export function getNextMaterialOrder(): number {
  const materials = getMaterials();
  if (materials.length === 0) return 1;
  return Math.max(...materials.map(m => m.order)) + 1;
}
