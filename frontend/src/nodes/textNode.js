import { useEffect, useRef, useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';
import { useStore } from '../store';
import { shallow } from 'zustand/shallow';

export const TextNode = ({ id, data, selected }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const [inputWidth, setInputWidth] = useState(50);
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
      setInputWidth(Math.max(spanWidth + 10, 50));
    }
  }, [currText]);

  const handleChange = (e) => {
    const value = e.target.value;
    const newCursorPos = e.target.selectionStart;

    setCurrText(value);
    setCursorPos(newCursorPos);

    const beforeCursor = value.slice(0, newCursorPos);

    let lastOpenBrace = -1;
    let braceCount = 0;

    for (let i = beforeCursor.length - 1; i >= 0; i--) {
      if (beforeCursor.slice(i, i + 2) === '}}') {
        braceCount++;
        i--;
      } else if (beforeCursor.slice(i, i + 2) === '{{') {
        if (braceCount > 0) {
          braceCount--;
        } else {
          lastOpenBrace = i;
          break;
        }
        i--;
      }
    }

    if (lastOpenBrace !== -1 && newCursorPos > lastOpenBrace + 1) {
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  const handleSelectInput = (inputId) => {
    const beforeCursor = currText.slice(0, cursorPos);
    let lastOpenBrace = -1;
    let braceCount = 0;

    for (let i = beforeCursor.length - 1; i >= 0; i--) {
      if (beforeCursor.slice(i, i + 2) === '}}') {
        braceCount++;
        i--;
      } else if (beforeCursor.slice(i, i + 2) === '{{') {
        if (braceCount > 0) {
          braceCount--;
        } else {
          lastOpenBrace = i;
          break;
        }
        i--;
      }
    }

    if (lastOpenBrace !== -1) {
      const before = currText.slice(0, lastOpenBrace);
      const after = currText.slice(cursorPos);
      const newText = `${before}{{${inputId}}}${after}`;

      setCurrText(newText);
      updateNodeField(id, 'text', newText);
      setShowDropdown(false);

      setTimeout(() => {
        if (inputRef.current) {
          const newCursorPos = lastOpenBrace + `{{${inputId}}}`.length;
          inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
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

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') setShowDropdown(false);
    if (showDropdown && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
    }
  };

  const handleBlur = () => {
    setTimeout(() => {
      setShowDropdown(false);
    }, 150);
  };

  return (
    <BaseNode
      id={id}
      label="Text"
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input` },
        { type: 'source', position: Position.Right, id: `${id}-output` },
      ]}
      selected={selected}
    >
      <div className="relative w-full flex justify-center items-center">
        <span
          ref={spanRef}
          className="absolute invisible whitespace-pre text-[13px] px-1 font-sans"
        >
          {currText || 'Text'}
        </span>

        <input
          ref={inputRef}
          type="text"
          value={currText}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder="Text"
          style={{ width: inputWidth }}
          className="text-center mb-1 text-sm px-1 py-[2px] border border-gray-300 dark:border-white/50 rounded bg-white dark:bg-[#9983d5] text-black dark:text-white transition-colors"
        />

        {showDropdown && inputNodes.length > 0 && (
          <div className="absolute top-full mt-1 z-10 min-w-32 bg-white dark:bg-[#9983d5] border dark:border-white/40 rounded shadow">
            {inputNodes.map((node) => (
              <div
                key={node.id}
                className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-100 dark:hover:bg-white/10 border-b last:border-b-0 dark:border-white/20"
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

