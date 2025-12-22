import { useEffect, useState, useCallback } from 'react';
import { getSetting, saveSetting } from '../utils/db';
import './ControlPanel.css';

interface ControlPanelProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onSeek: (step: number) => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export function ControlPanel({
  currentStep,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onPlay,
  onPause,
  onReset,
  onSeek,
  speed,
  onSpeedChange,
}: ControlPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  
  // 加载保存的播放速度
  useEffect(() => {
    getSetting('playback-speed').then((saved) => {
      if (saved && typeof saved === 'number') {
        onSpeedChange(saved);
      }
    });
  }, [onSpeedChange]);
  
  // 保存播放速度
  const handleSpeedChange = (newSpeed: number) => {
    onSpeedChange(newSpeed);
    saveSetting('playback-speed', newSpeed);
  };
  
  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 忽略输入框中的按键
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          onPrev();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onNext();
          break;
        case ' ':
          e.preventDefault();
          if (isPlaying) {
            onPause();
          } else {
            onPlay();
          }
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          onReset();
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, onPrev, onNext, onPlay, onPause, onReset]);
  
  // 进度条拖拽
  const handleProgressMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const step = Math.round(percent * (totalSteps - 1));
    onSeek(Math.max(0, Math.min(totalSteps - 1, step)));
  }, [totalSteps, onSeek]);
  
  const handleProgressMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const progressBar = document.querySelector('.progress-bar') as HTMLDivElement;
    if (!progressBar) return;
    
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const step = Math.round(percent * (totalSteps - 1));
    onSeek(Math.max(0, Math.min(totalSteps - 1, step)));
  }, [isDragging, totalSteps, onSeek]);
  
  const handleProgressMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);
  
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleProgressMouseMove);
      window.addEventListener('mouseup', handleProgressMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleProgressMouseMove);
        window.removeEventListener('mouseup', handleProgressMouseUp);
      };
    }
  }, [isDragging, handleProgressMouseMove, handleProgressMouseUp]);
  
  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;
  
  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];
  
  return (
    <div className="control-panel">
      <div className="controls-row">
        <div className="control-buttons">
          <button className="control-btn" onClick={onPrev} disabled={currentStep === 0}>
            <span className="btn-icon">⏮</span>
            <span className="btn-label">上一步</span>
            <span className="shortcut">←</span>
          </button>
          
          <button className="control-btn play-btn" onClick={isPlaying ? onPause : onPlay}>
            <span className="btn-icon">{isPlaying ? '⏸' : '▶'}</span>
            <span className="btn-label">{isPlaying ? '暂停' : '播放'}</span>
            <span className="shortcut">Space</span>
          </button>
          
          <button className="control-btn" onClick={onNext} disabled={currentStep >= totalSteps - 1}>
            <span className="btn-icon">⏭</span>
            <span className="btn-label">下一步</span>
            <span className="shortcut">→</span>
          </button>
          
          <button className="control-btn reset-btn" onClick={onReset}>
            <span className="btn-icon">↺</span>
            <span className="btn-label">重置</span>
            <span className="shortcut">R</span>
          </button>
        </div>
        
        <div className="speed-control">
          <span className="speed-label">速度：</span>
          <div className="speed-buttons">
            {speedOptions.map((s) => (
              <button
                key={s}
                className={`speed-btn ${speed === s ? 'active' : ''}`}
                onClick={() => handleSpeedChange(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
        
        <div className="step-info">
          步骤 {currentStep + 1} / {totalSteps}
        </div>
      </div>
      
      <div 
        className="progress-bar"
        onMouseDown={handleProgressMouseDown}
      >
        <div 
          className="progress-fill" 
          style={{ width: `${progress}%` }}
        />
        <div 
          className="progress-handle"
          style={{ left: `${progress}%` }}
        />
      </div>
    </div>
  );
}
