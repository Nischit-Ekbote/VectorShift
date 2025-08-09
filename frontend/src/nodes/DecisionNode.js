import { useState, useRef, useEffect } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const DecisionNode = ({ id, data, selected }) => {
  const [condition, setCondition] = useState(data?.condition || '');
  const spanRef = useRef(null);
  const inputRef = useRef(null);
  const [inputWidth, setInputWidth] = useState(70);

  useEffect(() => {
    if (spanRef.current) {
      const spanWidth = spanRef.current.scrollWidth;
      setInputWidth(Math.max(spanWidth + 10, 50));
    }
  }, [condition]);

  return (
    <BaseNode
      id={id}
      shape="diamond"
      label="Decision"
      selected={selected}
      handles={[
        { type: 'value', position: Position.Right, id: `${id}-true` },
        { type: 'value', position: Position.Left, id: `${id}-false` },
        { type: 'target', position: Position.Top, id: `${id}-value` },
      ]}
    >
      <div className="w-full text-center relative">
        <span
          ref={spanRef}
          className="absolute invisible whitespace-pre text-[13px] px-1 font-sans"
        >
          {condition || 'Condition'}
        </span>

        <input
          ref={inputRef}
          type="text"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          placeholder="Condition"
          className="mb-1 border dark:placeholder-white border-gray-300 dark:border-white/40 rounded text-sm px-2 py-1 bg-white dark:bg-[#9983d5] text-black dark:text-white"
          style={{ width: inputWidth }}
        />

        <div className="text-xs text-gray-500 dark:text-white/70">
          <span className="text-[#43BCCD] font-medium">True</span> /{' '}
          <span className="text-[#F45B69] font-medium">False</span>
        </div>
      </div>
    </BaseNode>
  );
};

