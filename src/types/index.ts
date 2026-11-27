// 算法步骤类型
export interface AlgorithmStep {
  id: number;
  description: string;
  // 代码行号映射：语言 -> 行号数组
  codeLines: {
    java: number[];
    python: number[];
    golang: number[];
    javascript: number[];
  };
  // 矩阵状态
  matrix: number[][];
  // 高亮的单元格 [row, col]
  highlightCells: [number, number][];
  // 标记为0的行
  markedRows: number[];
  // 标记为0的列
  markedCols: number[];
  // 变量状态
  variables: Record<string, string | number | boolean | number[]>;
  // 动画类型
  animationType: 'scan' | 'mark' | 'set-zero' | 'complete' | 'init';
  // 箭头指示
  arrows?: Arrow[];
  // 标注文本
  annotations?: Annotation[];
}

// 箭头类型
export interface Arrow {
  from: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  targetLane?: 'row' | 'column';
}

// 标注类型
export interface Annotation {
  position: [number, number];
  text: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
}

// 支持的编程语言
export type ProgrammingLanguage = 'java' | 'python' | 'golang' | 'javascript';

// 算法类型
export type AlgorithmType = 'extra-space' | 'constant-space';

// 播放状态
export interface PlaybackState {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
}

// 数据样例
export interface DataExample {
  name: string;
  matrix: number[][];
}
