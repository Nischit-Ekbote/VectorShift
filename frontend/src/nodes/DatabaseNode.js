import { BaseNode } from "./BaseNode"
import { Position } from "reactflow"

function DatabaseNode({ id, data, selected }) {
  return (
    <BaseNode
        label="Database"
        shape="oval"
        handles={[
            { type: "target", position: Position.Left, id: `${id}-input` },
            { type: "source", position: Position.Right, id: `${id}-value`}
            
        ]}
        selected={selected}
    >
        
        
    </BaseNode>
  )
}

export default DatabaseNode
