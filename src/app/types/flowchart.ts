export type NodeType = 'start' | 'process' | 'decision' | 'end';

export interface FlowchartNode {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
}

export interface Connection {
  from: string;
  to: string;
  label?: string; // For decision nodes: "Yes" or "No"
}

export interface Flowchart {
  nodes: FlowchartNode[];
  connections: Connection[];
}

export interface Question {
  id: string;
  questionText: string;
  correctFlowchart: Flowchart;
}
