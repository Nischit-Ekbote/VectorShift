import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const BooleanNode = ({ id, data, selected }) => {
  const [checked, setChecked] = useState(data?.checked || false);
  return (
    <BaseNode
      id={id}
      label="Boolean"
      description="True/False value."
      handles={[
        { type: "source", position: Position.Right, id: `${id}-bool` }
      ]}
      selected={selected}
    >
      <div>
        <label>
          Value:
          <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />
        </label>
      </div>
    </BaseNode>
  );
};