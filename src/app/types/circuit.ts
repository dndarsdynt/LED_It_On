export type ComponentType = 'switch' | 'and' | 'or' | 'not' | 'xor' | 'led';

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  label?: string;
  x: number;
  y: number;
  state?: boolean;
}

export interface Wire {
  from: string;
  to: string;
  label?: string;
}

export interface Circuit {
  components: CircuitComponent[];
  wires: Wire[];
}

export interface CircuitQuestion {
  id: string;
  title: string;
  questionText: string;
  correctCircuit: Circuit;
  categoryId?: string;
}

export interface Material {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface LevelCategory {
  id: string;
  name: string;
  description: string;
  order: number;
  questionIds: string[];
}
