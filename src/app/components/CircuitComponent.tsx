import { ComponentType } from '../types/circuit';
import { Lightbulb, Power } from 'lucide-react';
import { motion } from 'motion/react';
import LogicGateSymbol from './LogicGateSymbol';

interface CircuitComponentProps {
  type: ComponentType;
  id?: string;
  label?: string;
  state?: boolean;
  isCorrect?: boolean;
  isIncorrect?: boolean;
  onClick?: () => void;
  showLabel?: boolean;
  onLabelChange?: (label: string) => void;
  editable?: boolean;
}

export default function CircuitComponent({
  type,
  id,
  label,
  state,
  isCorrect,
  isIncorrect,
  onClick,
  showLabel = true,
  onLabelChange,
  editable = false
}: CircuitComponentProps) {
  const getComponentDisplay = () => {
    switch (type) {
      case 'switch':
        return (
          <div className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
              state
                ? 'bg-gradient-to-br from-green-400 to-green-600'
                : 'bg-gradient-to-br from-gray-300 to-gray-400'
            }`}>
              <Power className={`w-8 h-8 ${state ? 'text-white' : 'text-gray-600'}`} />
            </div>
            {showLabel && <span className="text-xs text-gray-600">Saklar</span>}
            {editable && onLabelChange ? (
              <input
                type="text"
                value={label || ''}
                onChange={(e) => {
                  e.stopPropagation();
                  onLabelChange(e.target.value);
                }}
                onClick={(e) => e.stopPropagation()}
                placeholder="Label"
                className="text-xs text-center w-16 px-1 py-0.5 border rounded"
                maxLength={10}
              />
            ) : (
              label && <span className="text-xs font-bold text-gray-700">{label}</span>
            )}
            {id && <span className="text-xs text-gray-400">{id}</span>}
          </div>
        );

      case 'led':
        return (
          <div className="flex flex-col items-center gap-2">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              state
                ? 'bg-yellow-400 shadow-xl shadow-yellow-400/60 animate-pulse'
                : 'bg-gray-300 shadow-md'
            }`}>
              <Lightbulb className={`w-8 h-8 ${state ? 'text-yellow-900' : 'text-gray-600'}`} />
            </div>
            {showLabel && <span className="text-xs text-gray-600">LED</span>}
            {editable && onLabelChange ? (
              <input
                type="text"
                value={label || ''}
                onChange={(e) => {
                  e.stopPropagation();
                  onLabelChange(e.target.value);
                }}
                onClick={(e) => e.stopPropagation()}
                placeholder="Label"
                className="text-xs text-center w-16 px-1 py-0.5 border rounded"
                maxLength={10}
              />
            ) : (
              label && <span className="text-xs font-bold text-gray-700">{label}</span>
            )}
            {id && <span className="text-xs text-gray-400">{id}</span>}
          </div>
        );

      case 'and':
      case 'or':
      case 'not':
      case 'xor':
        const gateColors = {
          and: 'from-blue-400 to-blue-600',
          or: 'from-purple-400 to-purple-600',
          not: 'from-red-400 to-red-600',
          xor: 'from-green-400 to-green-600'
        };

        return (
          <div className="flex flex-col items-center gap-2">
            <div className={`w-24 h-20 bg-gradient-to-br ${gateColors[type]} rounded-xl flex items-center justify-center shadow-lg p-2`}>
              <LogicGateSymbol type={type} className="w-full h-full text-white" />
            </div>
            {showLabel && <span className="text-xs text-gray-600">Gerbang {type.toUpperCase()}</span>}
            {editable && onLabelChange ? (
              <input
                type="text"
                value={label || ''}
                onChange={(e) => {
                  e.stopPropagation();
                  onLabelChange(e.target.value);
                }}
                onClick={(e) => e.stopPropagation()}
                placeholder="Label"
                className="text-xs text-center w-16 px-1 py-0.5 border rounded"
                maxLength={10}
              />
            ) : (
              label && <span className="text-xs font-bold text-gray-700">{label}</span>
            )}
            {id && <span className="text-xs text-gray-400">{id}</span>}
          </div>
        );

      default:
        return null;
    }
  };

  const borderClass = isCorrect
    ? 'border-4 border-green-500 rounded-3xl'
    : isIncorrect
    ? 'border-4 border-red-500 rounded-3xl'
    : '';

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`cursor-pointer ${borderClass} p-2`}
      onClick={onClick}
    >
      {getComponentDisplay()}
    </motion.div>
  );
}
