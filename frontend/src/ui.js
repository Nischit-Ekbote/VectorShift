// PipelineUI.jsx
import { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, { Controls, Background, MiniMap } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { HexColorPicker } from 'react-colorful';

import { InputNode } from './nodes/inputNode';
import { LLMNode } from './nodes/llmNode';
import { OutputNode } from './nodes/outputNode';
import { TextNode } from './nodes/textNode';
import { BooleanNode } from './nodes/BooleanNode';
import { DecisionNode } from './nodes/DecisionNode';
import DatabaseNode from './nodes/DatabaseNode';
import ApiNode from './nodes/ApiNode.js';
import { PromptNode } from './nodes/PromptNode';
import { MathNode } from './nodes/MathNode';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };
const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  customOutput: OutputNode,
  text: TextNode,
  boolean: BooleanNode,
  decision: DecisionNode,
  database: DatabaseNode,
  api: ApiNode,
  prompt: PromptNode,
  math: MathNode,
};

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  removeNode: state.removeNode,
});

export const PipelineUI = () => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedNodes, setSelectedNodes] = useState([]);
  const [selectedEdges, setSelectedEdges] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const {
    nodes,
    edges,
    getNodeID,
    addNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    removeNode,
  } = useStore(selector, shallow);

  const getInitNodeData = (nodeID, type) => {
    return { id: nodeID, nodeType: `${type}` };
  };

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const bounds = reactFlowWrapper.current.getBoundingClientRect();

      const appData = event.dataTransfer.getData('application/reactflow');
      if (!appData) return;

      const { nodeType: type } = JSON.parse(appData);
      if (!type) return;

      const position = reactFlowInstance.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      const nodeID = getNodeID(type);
      const newNode = {
        id: nodeID,
        type,
        position,
        data: getInitNodeData(nodeID, type),
      };

      addNode(newNode);
    },
    [reactFlowInstance, getNodeID, addNode]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onSelectionChange = useCallback(({ nodes, edges }) => {
    setSelectedNodes(nodes || []);
    setSelectedEdges(edges || []);
  }, []);

  const handleWrapperClick = (e) => {
    if (e.target === reactFlowWrapper.current) {
      setSelectedNodes([]);
      setSelectedEdges([]);
      reactFlowInstance?.setNodes((n) => n.map((node) => ({ ...node, selected: false })));
    }
  };

  const handleKeyDown = useCallback(
    (e) => {
      if (e.ctrlKey && e.key === 'z') {
        undo();
        e.preventDefault();
      }
      if (e.ctrlKey && e.key === 'y') {
        redo();
        e.preventDefault();
      }

      if (e.key === 'Delete') {
        selectedNodes.forEach((node) => removeNode(node.id));
        selectedEdges.forEach((edge) => {
          const updatedEdges = edges.filter((e) => e.id !== edge.id);
          useStore.setState({ edges: updatedEdges });
        });
        setSelectedNodes([]);
        setSelectedEdges([]);
      }
    },
    [selectedNodes, selectedEdges, removeNode, edges]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const pushToUndo = useCallback(() => {
    setUndoStack((stack) => [
      ...stack,
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ]);
    setRedoStack([]);
  }, [nodes, edges]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((stack) => [
      ...stack,
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ]);
    setUndoStack((stack) => stack.slice(0, -1));
    useStore.setState({ nodes: prev.nodes, edges: prev.edges });
  }, [undoStack, nodes, edges]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((stack) => [
      ...stack,
      { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) },
    ]);
    setRedoStack((stack) => stack.slice(0, -1));
    useStore.setState({ nodes: next.nodes, edges: next.edges });
  }, [redoStack, nodes, edges]);

  const wrappedOnNodesChange = useCallback(
    (changes) => {
      pushToUndo();
      onNodesChange(changes);
    },
    [onNodesChange, pushToUndo]
  );

  const wrappedOnEdgesChange = useCallback(
    (changes) => {
      pushToUndo();
      onEdgesChange(changes);
    },
    [onEdgesChange, pushToUndo]
  );

  const wrappedOnConnect = useCallback(
    (connection) => {
      pushToUndo();
      onConnect({
        ...connection,
        data: { color: '#BEBEBE' },
        style: { stroke: '#BEBEBE' },  
      });
    },
    [onConnect, pushToUndo]
  );

  const updateEdgeColor = (edgeId, newColor) => {
    const updatedEdges = edges.map((edge) =>
      edge.id === edgeId
        ? {
            ...edge,
            data: { ...edge.data, color: newColor },
            style: { ...edge.style, stroke: newColor },
          }
        : edge
    );
    useStore.setState({ edges: updatedEdges });
  };

  return (
    <>
      <div
        ref={reactFlowWrapper}
        style={{ width: '100vw', height: '100vh' }}
        onClick={handleWrapperClick}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges.map((edge) => ({
            ...edge,
            style: {
              stroke: edge.data?.color || '#BEBEBE',
              strokeWidth: 2,
            },
          }))}
          onNodesChange={wrappedOnNodesChange}
          onEdgesChange={wrappedOnEdgesChange}
          onConnect={wrappedOnConnect}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onInit={setReactFlowInstance}
          nodeTypes={nodeTypes}
          proOptions={proOptions}
          snapGrid={[gridSize, gridSize]}
          connectionLineType="smoothstep"
          onSelectionChange={onSelectionChange}
        >
          <Background color="#aaa" gap={gridSize} />
          <Controls />
          <MiniMap
            nodeColor={'#9983d5'}
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              width: 150,
              height: 100,
            }}
          />
        </ReactFlow>

        {/* Color Picker UI for Selected Edge */}
        {selectedEdges.length === 1 && (
          <div
            style={{
              position: 'absolute',
              top: "50%",
              right: 20,
              padding: '1rem',
              transform: 'translateY(-50%)',
              zIndex: 100,
            }}
          >
            <h4 style={{ marginBottom: '0.5rem' }} className="dark:text-white">Edge Color</h4>
            <HexColorPicker
              color={selectedEdges[0].data?.color || '#9983d5'}
              onChange={(color) => updateEdgeColor(selectedEdges[0].id, color)}
            />
          </div>
        )}
      </div>
    </>
  );
};

