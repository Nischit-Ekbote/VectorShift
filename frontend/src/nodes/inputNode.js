import { useState, useEffect, useRef } from 'react';
import { Position } from 'reactflow';
import { BaseNode } from './BaseNode';

export const InputNode = ({ id, data, selected }) => {
  const [currName, setCurrName] = useState(data?.inputName || id.replace('customInput-', 'input_'));
  const [inputType, setInputType] = useState(data.inputType || 'Text');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (selected && inputRef.current && inputType === 'Text') {
      inputRef.current.focus();
    }

    if (selected && inputType === 'File' && fileInputRef.current) {
      fileInputRef.current.click(); 
    }
  }, [selected, inputType]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const maxSize = 10 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setError('File size must be less than 10MB');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError('');
  };

  return (
    <BaseNode
      id={id}
      label="Input"
      handles={[
        { type: "source", position: Position.Right, id: `${id}-value` }
      ]}
      shape="parallelogram"
      selected={selected}
    >
      <div className="text-sm">
        {inputType === "Text" && (
          <label className="flex items-center gap-2">
            Name:
            <input 
              type="text"
              ref={inputRef}
              value={currName}
              onChange={e => setCurrName(e.target.value)}
              className="px-2 py-1 border border-gray-300 dark:border-white/40 rounded bg-white dark:bg-[#9983d5] text-black dark:text-white"
            />
          </label>
        )}

        {inputType === "File" && (
          <div className="mt-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            {file ? (
              <div className="text-sm">
                <strong>Selected:</strong> {file.name}
              </div>
            ) : (
              <div className="italic text-gray-500 dark:text-white/80 text-sm">
                No file selected
              </div>
            )}
            {error && (
              <div className="text-red-500 text-xs mt-1">{error}</div>
            )}
          </div>
        )}

        <label className="block mt-3">
          Type:
          <select
            value={inputType}
            onChange={e => setInputType(e.target.value)}
            className="ml-2 px-2 py-1 rounded border border-gray-300 dark:border-white/40 bg-white dark:bg-[#9983d5] text-black dark:text-white"
          >
            <option value="Text">Text</option>
            <option value="File">File</option>
          </select>
        </label>
      </div>
    </BaseNode>
  );
};

