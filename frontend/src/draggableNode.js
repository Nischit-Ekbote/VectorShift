// draggableNode.js

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export const DraggableNode = ({ type, label, icon = "🔧" }) => {
  const [isHovered, setIsHovered] = useState(false);

  const onDragStart = (event, nodeType) => {
    const appData = { nodeType };
    event.dataTransfer.setData("application/reactflow", JSON.stringify(appData));
    event.dataTransfer.effectAllowed = "move";
    event.target.style.cursor = "grabbing";
  };

  const onDragEnd = (event) => {
    event.target.style.cursor = "grab";
  };

  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}
    >
      {/* Hover Label */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ y: -5, opacity: 0 }}
            animate={{ y: -10, opacity: 1 }}
            exit={{ y: -5, opacity: 0 }}
            style={{
              position: "absolute",
              top: "-24px",
              color: "#9883D5",
              backgroundColor: "#D5D2FD",
              fontSize: "12px",
              padding: "4px 8px",
              borderRadius: "6px",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Icon Button */}
      <div
        data-node-type={type}
        draggable
        onDragStart={(event) => onDragStart(event, type)}
        onDragEnd={onDragEnd}
        onMouseOver={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          cursor: "grab",
          width: "15px",
          height: "15px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          borderRadius: "100%",
          backgroundColor: isHovered ? "#D5D2FD" : "#9883D5",
          color: isHovered ? "#9883D5" : "#fff",
          transition: "background-color 0.2s",
        }}
      >
        <span style={{ fontSize: "16px" }} className="text-red">{icon}</span>
      </div>
    </div>
  );
};
