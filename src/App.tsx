import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Header } from './components/Header';
import { DataInput } from './components/DataInput';
import { CodePanel } from './components/CodePanel';
import { Canvas } from './components/Canvas';
import { ControlPanel } from './components/ControlPanel';
import { ThoughtsModal } from './components/ThoughtsModal';
import { WeChatFloat } from './components/WeChatFloat';
import { generateSteps } from './algorithms';
import type { AlgorithmType } from './types';
import './App.css';

function App() {
  const [matrix, setMatrix] = useState<number[][]>([[1, 1, 1], [1, 0, 1], [1, 1, 1]]);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('extra-space');
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showThoughts, setShowThoughts] = useState(false);
  
  const playIntervalRef = useRef<number | null>(null);
  
  // 使用 useMemo 生成算法步骤
  const steps = useMemo(() => generateSteps(matrix, algorithm), [matrix, algorithm]);
  
  // 当 matrix 或 algorithm 变化时重置步骤
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentStep(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsPlaying(false);
  }, [matrix, algorithm]);
  
  // 播放控制
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      playIntervalRef.current = window.setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    }
    
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, speed, steps.length]);
  
  const handlePrev = useCallback(() => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, []);
  
  const handleNext = useCallback(() => {
    setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
  }, [steps.length]);
  
  const handlePlay = useCallback(() => {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(true);
  }, [currentStep, steps.length]);
  
  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);
  
  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStep(0);
  }, []);
  
  const handleSeek = useCallback((step: number) => {
    setCurrentStep(step);
  }, []);
  
  const currentStepData = steps[currentStep] || null;
  
  return (
    <div className="app">
      <Header onShowThoughts={() => setShowThoughts(true)} />
      
      <DataInput
        onMatrixChange={setMatrix}
        currentAlgorithm={algorithm}
        onAlgorithmChange={setAlgorithm}
      />
      
      <div className="main-content">
        <div className="code-section">
          <CodePanel algorithm={algorithm} currentStep={currentStepData} />
        </div>
        
        <div className="canvas-section">
          <Canvas step={currentStepData} algorithm={algorithm} />
        </div>
      </div>
      
      <ControlPanel
        currentStep={currentStep}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onPrev={handlePrev}
        onNext={handleNext}
        onPlay={handlePlay}
        onPause={handlePause}
        onReset={handleReset}
        onSeek={handleSeek}
        speed={speed}
        onSpeedChange={setSpeed}
      />
      
      <ThoughtsModal isOpen={showThoughts} onClose={() => setShowThoughts(false)} />
      <WeChatFloat />
    </div>
  );
}

export default App;
