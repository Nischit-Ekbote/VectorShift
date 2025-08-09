import { Position } from 'reactflow';
import { useStore } from '../store.js';
import { BaseNode } from './BaseNode';
import { shallow } from 'zustand/shallow';

export const LLMNode = ({ id, data, selected }) => {
  const selector = (state) => ({
    nodes: state.nodes,
    edges: state.edges,
    onConnect: state.onConnect,
  });
  const { nodes, onConnect } = useStore(selector, shallow);

  const inputNodes = nodes.filter((node) => node.type === 'customInput');
  const promptNodes = nodes.filter((node) => node.type === 'prompt'); 

  const handleSystemSelect = (e) => {
    const sourceId = e.target.value;
    if (!sourceId) return;

    onConnect({
      source: sourceId,
      sourceHandle: `${sourceId}-output`, 
      target: id,
      targetHandle: `${id}-system`, 
    });
  };

  const handlePromptSelect = (e) => {
    const sourceId = e.target.value;
    if (!sourceId) return;

    onConnect({
      source: sourceId,
      sourceHandle: `${sourceId}-output`,
      target: id,
      targetHandle: `${id}-prompt`,
    });
  };

  return (
    <BaseNode
      id={id}
      label="LLM"
      //description="This is a LLM."
      handles={[
        { type: "target", position: Position.Left, id: `${id}-system`, style: { top: `${100 / 3}%` } },
        { type: "target", position: Position.Left, id: `${id}-prompt`, style: { top: `${200 / 3}%` } },
        { type: "source", position: Position.Right, id: `${id}-response` }
      ]}
      selected={selected}
    >
      <div className="space-y-3 w-full">
        <select
          className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#9883d5] text-black dark:text-white transition-colors"
          onChange={handleSystemSelect}
        >
          <option value="">Connect a system input</option>
          {inputNodes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.data?.label || item.id}
            </option>
          ))}
        </select>

        <select
          className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#9883d5] text-black dark:text-white transition-colors"
          onChange={handlePromptSelect}
        >
          <option value="">Connect a prompt</option>
          {promptNodes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.data?.label || item.id}
            </option>
          ))}
        </select>
      </div>
    </BaseNode>
  );
};

