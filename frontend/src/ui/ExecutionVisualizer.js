import React, { useState } from 'react';
import { useStore } from '../store.js';
import { shallow } from 'zustand/shallow';

export const ExecutionVisualizer = () => {
  const [isExecuting, setIsExecuting] = useState(false);

  const { nodes, edges } = useStore(
    (state) => ({
      nodes: state.nodes,
      edges: state.edges,
    }),
    shallow
  );

  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .execution-node {
        border-color: #9983d5 !important;
        border-radius: 20px;
        box-shadow: 0 0 20px #9983d5 !important;
        animation: nodeGlow 1s ease-in-out infinite alternate;
      }
      
      .execution-edge {
        stroke: #9983d5 !important;
        stroke-width: 3px !important;
        animation: edgeFlow 2s linear infinite;
        filter: drop-shadow(0 0 15px #9983d5) drop-shadow(0 0 25px rgba(153, 131, 213, 0.8)) !important;
      }
      
      @keyframes nodeGlow {
        from { box-shadow: 0 0 20px rgba(153, 131, 213, 0.6); }
        to { box-shadow: 0 0 30px rgba(153, 131, 213, 1); }
      }
      
      @keyframes edgeFlow {
        0% { 
          stroke-dasharray: 20 15; 
          stroke-dashoffset: 0;
          filter: drop-shadow(0 0 15px #9983d5) drop-shadow(0 0 25px rgba(153, 131, 213, 0.8));
        }
        50% {
          filter: drop-shadow(0 0 20px #9983d5) drop-shadow(0 0 35px rgba(153, 131, 213, 1));
        }
        100% { 
          stroke-dasharray: 20 15; 
          stroke-dashoffset: -35;
          filter: drop-shadow(0 0 15px #9983d5) drop-shadow(0 0 25px rgba(153, 131, 213, 0.8));
        }
      }
      
      /* Additional glow enhancement for edges */
      .execution-edge::before {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(45deg, transparent, rgba(153, 131, 213, 0.3), transparent);
        border-radius: 2px;
        z-index: -1;
        animation: edgeGlowPulse 1.5s ease-in-out infinite alternate;
      }
      
      @keyframes edgeGlowPulse {
        from { opacity: 0.5; }
        to { opacity: 1; }
      }
    `;
    document.head.appendChild(style);

    return () => document.head.removeChild(style);
  }, []);

  const clearExecution = () => {
    nodes.forEach(node => {
      const nodeElement = document.querySelector(`[data-id="${node.id}"]`);
      if (nodeElement) {
        nodeElement.classList.remove('execution-node');
      }
    });

    edges.forEach(edge => {
      const edgeElement = document.querySelector(`[data-testid="rf__edge-${edge.id}"] path`);
      if (edgeElement) {
        edgeElement.classList.remove('execution-edge');
      }
    });
  };

  const getStartingNodes = () => {
    return nodes.filter(node =>
      !edges.some(edge => edge.target === node.id)
    );
  };

  const getConnectedNodes = (nodeId) => {
    return edges
      .filter(edge => edge.source === nodeId)
      .map(edge => edge.target);
  };

  const getOutgoingEdges = (nodeId) => {
    return edges.filter(edge => edge.source === nodeId);
  };

  const executeVisualization = async () => {
    if (isExecuting) return;

    setIsExecuting(true);
    clearExecution();

    const startingNodes = getStartingNodes();
    const visited = new Set();
    const queue = [...startingNodes];

    while (queue.length > 0) {
      const currentNode = queue.shift();

      if (visited.has(currentNode.id)) continue;
      visited.add(currentNode.id);

      const nodeElement = document.querySelector(`[data-id="${currentNode.id}"]`);
      if (nodeElement) {
        nodeElement.classList.add('execution-node');
      }

      await new Promise(resolve => setTimeout(resolve, 600));

      const outgoingEdges = getOutgoingEdges(currentNode.id);
      const connectedNodeIds = getConnectedNodes(currentNode.id);

      outgoingEdges.forEach(edge => {
        const edgeElement = document.querySelector(`[data-testid="rf__edge-${edge.id}"] path`);
        if (edgeElement) {
          edgeElement.classList.add('execution-edge');
        }
      });

      connectedNodeIds.forEach(nodeId => {
        const connectedNode = nodes.find(n => n.id === nodeId);
        if (connectedNode && !visited.has(nodeId)) {
          queue.push(connectedNode);
        }
      });

      await new Promise(resolve => setTimeout(resolve, 600)); 
    }

    await new Promise(resolve => setTimeout(resolve, 1500));

    clearExecution();
    setIsExecuting(false);
  };

  return (
    <div className="fixed top-20 right-5 z-50">
      <button
        onClick={executeVisualization}
        disabled={isExecuting || nodes.length === 0}
        className="bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed text-black font-medium py-2.5 px-4 rounded-lg transition-all duration-200 flex items-center gap-2"
      >
        {isExecuting ? (
          <>
            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            Executing...
          </>
        ) : (
          <>
            <span className="text-lg">▶</span>
            Execute Pipeline
          </>
        )}
      </button>

      {nodes.length === 0 && (
        <p className="text-sm text-gray-500 mt-2 text-center">
          Add nodes to execute
        </p>
      )}
    </div>
  );
};
