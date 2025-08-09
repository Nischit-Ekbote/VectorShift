import { useEffect, useRef, useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';
import { shallow } from 'zustand/shallow';

export const MathNode = ({ id, data, selected }) => {
  const [currExpr, setCurrExpr] = useState(data?.expression || '{{a}} + {{b}}');
  const [inputWidth, setInputWidth] = useState(80);
  const [showDropdown, setShowDropdown] = useState(false);
  const [cursorPos, setCursorPos] = useState(0);

  const spanRef = useRef(null);
  const inputRef = useRef(null);

  const { nodes, onConnect, updateNodeField } = useStore(
    (state) => ({
      nodes: state.nodes,
      onConnect: state.onConnect,
      updateNodeField: state.updateNodeField,
    }),
    shallow
  );

  const inputNodes = nodes.filter((node) => node.type === 'customInput');

  useEffect(() => {
    if (spanRef.current) {
      const spanWidth = spanRef.current.scrollWidth;
      setInputWidth(Math.max(spanWidth + 20, 80));
    }
  }, [currExpr]);

  const handleChange = (e) => {
    const value = e.target.value;
    const newCursorPos = e.target.selectionStart;

    setCurrExpr(value);
    setCursorPos(newCursorPos);

    const beforeCursor = value.slice(0, newCursorPos);
    let lastOpenBrace = -1;
    let braceCount = 0;

    for (let i = beforeCursor.length - 1; i >= 0; i--) {
      if (beforeCursor.slice(i, i + 2) === '}}') {
        braceCount++; i--;
      } else if (beforeCursor.slice(i, i + 2) === '{{') {
        if (braceCount > 0) braceCount--;
        else { lastOpenBrace = i; break; }
        i--;
      }
    }

    setShowDropdown(lastOpenBrace !== -1 && newCursorPos > lastOpenBrace + 1);
  };

  const handleSelectInput = (inputId) => {
    const beforeCursor = currExpr.slice(0, cursorPos);
    let lastOpenBrace = -1;
    let braceCount = 0;

    for (let i = beforeCursor.length - 1; i >= 0; i--) {
      if (beforeCursor.slice(i, i + 2) === '}}') {
        braceCount++; i--;
      } else if (beforeCursor.slice(i, i + 2) === '{{') {
        if (braceCount > 0) braceCount--;
        else { lastOpenBrace = i; break; }
        i--;
      }
    }

    if (lastOpenBrace !== -1) {
      const before = currExpr.slice(0, lastOpenBrace);
      const after = currExpr.slice(cursorPos);
      const newText = `${before}{{${inputId}}}${after}`;

      setCurrExpr(newText);
      updateNodeField(id, 'expression', newText);
      setShowDropdown(false);

      setTimeout(() => {
        if (inputRef.current) {
          const newCursor = lastOpenBrace + `{{${inputId}}}`.length;
          inputRef.current.setSelectionRange(newCursor, newCursor);
          inputRef.current.focus();
        }
      }, 0);

      onConnect({
        source: inputId,
        sourceHandle: `${inputId}-output`,
        target: id,
        targetHandle: `${id}-input`,
      });
    }
  };

  return (
    <BaseNode
      id={id}
      label="Math"
      selected={selected}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input` },
        { type: 'source', position: Position.Right, id: `${id}-output` },
      ]}
    >
      <div className="relative w-full flex justify-center items-center">
        <span
          ref={spanRef}
          className="absolute invisible whitespace-pre text-[13px] font-sans px-1"
        >
          {currExpr || '{{a}} + {{b}}'}
        </span>
        <input
          ref={inputRef}
          type="text"
          value={currExpr}
          onChange={handleChange}
          onKeyDown={(e) => e.key === 'Escape' && setShowDropdown(false)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
          placeholder="{{a}} + {{b}}"
          className="text-center mb-1 text-sm px-2 py-1 rounded border border-gray-300 dark:border-white/40 bg-white dark:bg-[#9983d5] text-black dark:text-white"
          style={{ width: inputWidth }}
        />
        {showDropdown && inputNodes.length > 0 && (
          <div className="absolute top-full mt-1 w-fit bg-white dark:bg-[#1a1b26] border border-gray-300 dark:border-white/30 rounded shadow z-10 text-sm">
            {inputNodes.map((node) => (
              <div
                key={node.id}
                className="px-3 py-2 hover:bg-blue-50 dark:hover:bg-white/10 cursor-pointer border-b last:border-b-0 border-gray-200 dark:border-white/10"
                onClick={() => handleSelectInput(node.id)}
              >
                {node.data?.label || node.id}
              </div>
            ))}
          </div>
        )}
      </div>
    </BaseNode>
  );
};

