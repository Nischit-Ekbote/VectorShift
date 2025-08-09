import { BaseNode } from './BaseNode';
import { Position } from 'reactflow';
import { useEffect, useRef, useState } from 'react';
import { Shuffle } from 'lucide-react';

function ApiNode({ id, data, selected }) {
  const [method, setMethod] = useState('get');
  const [endpoint, setEndpoint] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (selected && inputRef.current) {
      inputRef.current.focus();
    }
  }, [selected]);

  return (
    <BaseNode
      id={id}
      label={<span className="font-semibold">API Decision</span>}
      selected={selected}
      handles={[
        { type: 'target', position: Position.Left, id: `${id}-input` },
        { type: 'source', position: Position.Right, id: `${id}-value` },
      ]}
    >
      <div className="flex flex-col gap-2 px-1 py-1 text-sm">
        <div className="flex gap-2 items-center">
          <label className="text-xs font-medium">Method:</label>
          <select
            value={method}
            onChange={e => setMethod(e.target.value)}
            className="text-xs rounded px-2 py-1 border border-gray-300 dark:border-white/40 bg-white dark:bg-[#9983d5] text-black dark:text-white"
          >
            <option value="get">GET</option>
            <option value="post">POST</option>
            <option value="put">PUT</option>
            <option value="delete">DELETE</option>
          </select>
        </div>
        <div className="flex gap-2 items-center">
          <label className="text-xs font-medium">Endpoint:</label>
          <input
            type="text"
            ref={inputRef}
            value={endpoint}
            onChange={e => setEndpoint(e.target.value)}
            className="text-xs px-2 dark:placeholder-white py-1 border border-gray-300 dark:border-white/40 rounded w-full bg-white dark:bg-[#9983d5] text-black dark:text-white"
            placeholder="/api/..."
          />
        </div>
      </div>
    </BaseNode>
  );
}

export default ApiNode;

