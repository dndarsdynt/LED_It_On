import { ComponentType } from '../types/circuit';

interface LogicGateSymbolProps {
  type: ComponentType;
  className?: string;
}

export default function LogicGateSymbol({ type, className = "w-full h-full" }: LogicGateSymbolProps) {
  switch (type) {
    case 'and':
      return (
        <svg viewBox="0 0 100 80" className={className} fill="currentColor">
          {/* AND Gate */}
          <path d="M 10,10 L 10,70 L 50,70 Q 90,70 90,40 Q 90,10 50,10 Z" />
        </svg>
      );

    case 'or':
      return (
        <svg viewBox="0 0 100 80" className={className} fill="currentColor">
          {/* OR Gate */}
          <path d="M 10,10 Q 30,40 10,70 L 50,70 Q 90,70 90,40 Q 90,10 50,10 Z" />
          <path d="M 10,10 Q 25,40 10,70" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      );

    case 'not':
      return (
        <svg viewBox="0 0 100 80" className={className} fill="currentColor">
          {/* NOT Gate (Inverter) */}
          <path d="M 10,10 L 10,70 L 70,40 Z" />
          <circle cx="80" cy="40" r="8" fill="currentColor" />
        </svg>
      );

    case 'xor':
      return (
        <svg viewBox="0 0 100 80" className={className} fill="currentColor">
          {/* XOR Gate */}
          <path d="M 20,10 Q 40,40 20,70 L 60,70 Q 90,70 90,40 Q 90,10 60,10 Z" />
          <path d="M 20,10 Q 35,40 20,70" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M 10,10 Q 25,40 10,70" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      );

    default:
      return null;
  }
}
