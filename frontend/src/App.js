import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton } from './submit';
import ThemeToggle from './ui/ThemeToggle';
import { ExecutionVisualizer } from './ui/ExecutionVisualizer';

function App() {
  return (
    <div className="bg-white text-black dark:bg-[#1a1a1a] dark:text-white transition-colors duration-300">
      <PipelineToolbar />
      <PipelineUI />
      <ThemeToggle/>
      <ExecutionVisualizer/>
      <SubmitButton />
    </div>
  );
}

export default App;
