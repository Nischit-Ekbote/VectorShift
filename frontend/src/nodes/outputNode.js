// outputNode.js

import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const OutputNode = ({ id, data, selected }) => (
  <BaseNode
    id={id}
    label="Output"
    description="Output node."
    handles={[
      { type: "target", position: Position.Left, id: `${id}-input`  }
    ]}
    shape='parallelogram'
    selected={selected}
  />
);
