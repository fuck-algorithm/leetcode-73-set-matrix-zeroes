import { useEffect, useState } from 'react';
import type { ProgrammingLanguage, AlgorithmType, AlgorithmStep } from '../types';
import { getCode } from '../data/code';
import { getSetting, saveSetting } from '../utils/db';
import './CodePanel.css';

interface CodePanelProps {
  algorithm: AlgorithmType;
  currentStep: AlgorithmStep | null;
}

const languageNames: Record<ProgrammingLanguage, string> = {
  java: 'Java',
  python: 'Python',
  golang: 'Go',
  javascript: 'JavaScript',
};

export function CodePanel({ algorithm, currentStep }: CodePanelProps) {
  const [language, setLanguage] = useState<ProgrammingLanguage>('java');
  
  useEffect(() => {
    getSetting('preferred-language').then((saved) => {
      if (saved && ['java', 'python', 'golang', 'javascript'].includes(saved as string)) {
        setLanguage(saved as ProgrammingLanguage);
      }
    });
  }, []);
  
  const handleLanguageChange = (lang: ProgrammingLanguage) => {
    setLanguage(lang);
    saveSetting('preferred-language', lang);
  };
  
  const code = getCode(algorithm, language);
  const highlightLines = currentStep?.codeLines[language] || [];
  const variables = currentStep?.variables || {};
  
  // 获取变量在哪一行显示
  const getVariableForLine = (lineIndex: number): string | null => {
    // 简单的变量显示逻辑：在高亮行显示相关变量
    if (!highlightLines.includes(lineIndex + 1)) return null;
    
    const varEntries = Object.entries(variables);
    if (varEntries.length === 0) return null;
    
    // 只在第一个高亮行显示变量
    if (highlightLines[0] !== lineIndex + 1) return null;
    
    return varEntries
      .map(([key, value]) => `${key}=${typeof value === 'boolean' ? (value ? 'true' : 'false') : value}`)
      .join(', ');
  };
  
  return (
    <div className="code-panel">
      <div className="code-header">
        <span className="code-title">代码</span>
        <div className="language-tabs">
          {(Object.keys(languageNames) as ProgrammingLanguage[]).map((lang) => (
            <button
              key={lang}
              className={`lang-tab ${language === lang ? 'active' : ''}`}
              onClick={() => handleLanguageChange(lang)}
            >
              {languageNames[lang]}
            </button>
          ))}
        </div>
      </div>
      
      <div className="code-content">
        <pre className="code-pre">
          {code.map((line, index) => {
            const lineNum = index + 1;
            const isHighlighted = highlightLines.includes(lineNum);
            const variableDisplay = getVariableForLine(index);
            
            return (
              <div 
                key={index} 
                className={`code-line ${isHighlighted ? 'highlighted' : ''}`}
              >
                <span className="line-number">{lineNum}</span>
                <span className="line-content">{line || ' '}</span>
                {variableDisplay && (
                  <span className="variable-display">// {variableDisplay}</span>
                )}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
