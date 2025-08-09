import { BaseNode } from './BaseNode';
import { Position } from 'reactflow';
import { useState } from 'react';

export function PromptNode({ id, data, selected }) {
  const [text, setText] = useState("");
  return (
    <BaseNode
      id={id}
      label="Prompt"
      selected={selected}
      handles={[
        { type: "source", position: Position.Right, id: `${id}-response` },
      ]}
    >
      <div className="w-full space-y-2">
        <textarea
          value = {text}
          onChange = {(e) => setText(e.target.value) }
          placeholder="Enter your prompt..."
          rows={3}
          className="w-full p-2 text-sm rounded border border-gray-300 dark:border-white/40 bg-white dark:bg-[#9983d5] text-black dark:text-white resize-none dark:placeholder-white"
         />
      </div>
    </BaseNode>
  );
}

