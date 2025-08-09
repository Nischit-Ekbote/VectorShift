import { useState } from "react";
import { useStore } from "./store";
import { shallow } from "zustand/shallow";
import { Check } from "lucide-react";

export const SubmitButton = () => {
  const [responseData, setResponseData] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const { nodes, edges } = useStore(
    (state) => ({
      nodes: state.nodes,
      edges: state.edges,
    }),
    shallow
  );

  const handleSubmit = async () => {
    try {
      const payload = { nodes, edges };
      const res = await fetch("http://localhost:8000/pipelines/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      setResponseData(result);
      setShowPopup(true);
    } catch (error) {
      console.error("Submission failed:", error);
      alert(" Failed to submit pipeline.");
    }
  };

  return (
    <>
      <div className="fixed top-5 right-5 z-50">
        <button
          onClick={handleSubmit}
          className="bg-[#9883d5] hover:bg-gray-800 text-white font-medium py-2.5 px-5 rounded-lg transition-colors"
        >
          Submit
        </button>
      </div>

      {showPopup && responseData && (
        <div className="fixed inset-0 z-50 bg-black/20 dark:bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-[#9883d5] rounded-2xl p-8 w-full max-w-md mx-auto">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                <Check size={28} className="text-green-600 dark:text-green-400" />
              </div>
              
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Pipeline Submitted
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Your pipeline has been successfully processed
                </p>
              </div>

              <div className="w-full space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Nodes</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{responseData.num_nodes}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Edges</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{responseData.num_edges}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">Valid DAG</span>
                  <span className={`font-medium ${responseData.is_dag ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {responseData.is_dag ? "Yes" : "No"}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowPopup(false)}
                className="w-full bg-gray-900 hover:bg-gray-800 dark:bg-gray-100 dark:hover:bg-gray-200 text-white dark:text-gray-900 font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
