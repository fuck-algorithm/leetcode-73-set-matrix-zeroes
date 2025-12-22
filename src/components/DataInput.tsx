import { useState } from 'react';
import { dataExamples, generateRandomMatrix, validateMatrix } from '../data/examples';
import type { AlgorithmType } from '../types';
import { algorithmNames } from '../data/code';
import './DataInput.css';

interface DataInputProps {
  onMatrixChange: (matrix: number[][]) => void;
  currentAlgorithm: AlgorithmType;
  onAlgorithmChange: (algorithm: AlgorithmType) => void;
}

export function DataInput({ onMatrixChange, currentAlgorithm, onAlgorithmChange }: DataInputProps) {
  const [inputValue, setInputValue] = useState('[[1,1,1],[1,0,1],[1,1,1]]');
  const [error, setError] = useState<string | null>(null);
  
  const handleInputChange = (value: string) => {
    setInputValue(value);
    setError(null);
  };
  
  const handleApply = () => {
    const result = validateMatrix(inputValue);
    if (result.valid && result.matrix) {
      setError(null);
      onMatrixChange(result.matrix);
    } else {
      setError(result.error || '输入无效');
    }
  };
  
  const handleExampleClick = (matrix: number[][]) => {
    const str = JSON.stringify(matrix);
    setInputValue(str);
    setError(null);
    onMatrixChange(matrix);
  };
  
  const handleRandom = () => {
    const matrix = generateRandomMatrix();
    const str = JSON.stringify(matrix);
    setInputValue(str);
    setError(null);
    onMatrixChange(matrix);
  };
  
  return (
    <div className="data-input">
      <div className="input-row">
        <div className="algorithm-selector">
          <span className="label">算法：</span>
          <select 
            value={currentAlgorithm} 
            onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmType)}
            className="algorithm-select"
          >
            <option value="extra-space">{algorithmNames['extra-space']}</option>
            <option value="constant-space">{algorithmNames['constant-space']}</option>
          </select>
        </div>
        
        <div className="matrix-input-group">
          <span className="label">矩阵：</span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            className="matrix-input"
            placeholder="输入矩阵，如 [[1,0],[0,1]]"
          />
          <button onClick={handleApply} className="apply-btn">应用</button>
          <button onClick={handleRandom} className="random-btn">随机</button>
        </div>
        
        <div className="examples">
          <span className="label">样例：</span>
          {dataExamples.map((example, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(example.matrix)}
              className="example-btn"
            >
              {example.name}
            </button>
          ))}
        </div>
      </div>
      
      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
