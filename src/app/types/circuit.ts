export type ComponentType = 'switch' | 'and' | 'or' | 'not' | 'xor' | 'led';

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  label?: string; // User-defined label like "A", "B", "Output"
  x: number;
  y: number;
  state?: boolean; // For switches and LEDs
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
}
