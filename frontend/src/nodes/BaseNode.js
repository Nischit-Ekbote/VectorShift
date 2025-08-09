import { Handle } from 'reactflow';
import clsx from 'clsx';

const getShapeClasses = (shape) => {
  switch (shape) {
    case "oval":
      return "rounded-full min-w-[200px] min-h-[100px]";
    case "parallelogram":
      return "min-w-[150px] min-h-[80px] rounded";
    case "diamond":
      return "w-[150px] h-[150px] rounded";
    default:
      return "min-w-[150px] min-h-[80px] rounded";
  }
};

export const BaseNode = ({
  id,
  label,
  description,
  handles = [],
  style = {},
  shape = 'default',
  selected = false,
  children
}) => {
  return (
    <div
      className={clsx(
        "relative p-2 flex flex-col justify-center items-center",
        getShapeClasses(shape),
        {
          "border-2 border-dashed border-blue-500": selected,
          "border-2 border-black dark:border-[#9883D5]": !selected,
          "bg-white dark:bg-[#1e1e1e] text-black dark:text-white transition-colors": true
        }
      )}
      style={style}
    >
      {handles.map((handle, idx) => (
        <Handle
          key={idx}
          type={handle.type}
          position={handle.position}
          id={handle.id}
          className="shadow-[0px_0px_0px_2px_white] dark:shadow-[0px_0px_0px_2px_#1a1a1a]"
          style={{
            ...handle.style,
    }}
        />
      ))}

      <div className="font-semibold mb-2 text-center">{label}</div>
      <div className="text-sm text-center">{description}</div>
      {children}
    </div>
  );
};

