import type { AlgorithmStep } from '../types';

// 深拷贝矩阵
function cloneMatrix(matrix: number[][]): number[][] {
  return matrix.map(row => [...row]);
}

// 生成方法二（O(1)常数空间）的算法步骤
export function generateConstantSpaceSteps(inputMatrix: number[][]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const m = inputMatrix.length;
  const n = inputMatrix[0].length;
  
  const matrix = cloneMatrix(inputMatrix);
  let firstRowHasZero = false;
  let firstColHasZero = false;
  
  let stepId = 0;
  
  // 初始化步骤
  steps.push({
    id: stepId++,
    description: '初始化：使用第一行和第一列作为标记数组，额外用两个变量记录第一行/列是否有0',
    codeLines: { java: [3, 4, 5], python: [3, 4, 5], golang: [2, 3], javascript: [2, 3, 4] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: [],
    markedCols: [],
    variables: {
      m,
      n,
      firstRowHasZero,
      firstColHasZero,
    },
    animationType: 'init',
  });
  
  // 检查第一行是否有0
  for (let j = 0; j < n; j++) {
    const isZero = matrix[0][j] === 0;
    
    steps.push({
      id: stepId++,
      description: `检查第一行 [0][${j}]，值为 ${matrix[0][j]}${isZero ? '，发现0！' : ''}`,
      codeLines: { java: [8, 9, 10, 11], python: [4], golang: [6, 7, 8, 9], javascript: [7, 8, 9, 10] },
      matrix: cloneMatrix(matrix),
      highlightCells: [[0, j]],
      markedRows: [],
      markedCols: [],
      variables: {
        j,
        'matrix[0][j]': matrix[0][j],
        firstRowHasZero,
      },
      animationType: 'scan',
    });
    
    if (isZero) {
      firstRowHasZero = true;
      steps.push({
        id: stepId++,
        description: `第一行包含0，设置 firstRowHasZero = true`,
        codeLines: { java: [10], python: [4], golang: [8], javascript: [9] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[0, j]],
        markedRows: [0],
        markedCols: [],
        variables: {
          firstRowHasZero: true,
        },
        animationType: 'mark',
      });
      break;
    }
  }
  
  // 检查第一列是否有0
  for (let i = 0; i < m; i++) {
    const isZero = matrix[i][0] === 0;
    
    steps.push({
      id: stepId++,
      description: `检查第一列 [${i}][0]，值为 ${matrix[i][0]}${isZero ? '，发现0！' : ''}`,
      codeLines: { java: [15, 16, 17, 18], python: [5], golang: [13, 14, 15, 16], javascript: [14, 15, 16, 17] },
      matrix: cloneMatrix(matrix),
      highlightCells: [[i, 0]],
      markedRows: firstRowHasZero ? [0] : [],
      markedCols: [],
      variables: {
        i,
        'matrix[i][0]': matrix[i][0],
        firstColHasZero,
      },
      animationType: 'scan',
    });
    
    if (isZero) {
      firstColHasZero = true;
      steps.push({
        id: stepId++,
        description: `第一列包含0，设置 firstColHasZero = true`,
        codeLines: { java: [17], python: [5], golang: [15], javascript: [16] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, 0]],
        markedRows: firstRowHasZero ? [0] : [],
        markedCols: [0],
        variables: {
          firstColHasZero: true,
        },
        animationType: 'mark',
      });
      break;
    }
  }
  
  // 用第一行和第一列记录其他行列的0
  steps.push({
    id: stepId++,
    description: '开始扫描除第一行/列外的元素，用第一行/列记录0的位置',
    codeLines: { java: [22], python: [8], golang: [20], javascript: [21] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: firstRowHasZero ? [0] : [],
    markedCols: firstColHasZero ? [0] : [],
    variables: {
      firstRowHasZero,
      firstColHasZero,
    },
    animationType: 'scan',
  });
  
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      const isZero = matrix[i][j] === 0;
      
      steps.push({
        id: stepId++,
        description: `扫描位置 [${i}][${j}]，值为 ${matrix[i][j]}${isZero ? '，发现0！标记 matrix[' + i + '][0] 和 matrix[0][' + j + ']' : ''}`,
        codeLines: { java: [23, 24, 25, 26, 27], python: [9, 10, 11, 12], golang: [21, 22, 23, 24, 25], javascript: [22, 23, 24, 25, 26] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, j]],
        markedRows: firstRowHasZero ? [0] : [],
        markedCols: firstColHasZero ? [0] : [],
        variables: {
          i,
          j,
          'matrix[i][j]': matrix[i][j],
        },
        animationType: 'scan',
      });
      
      if (isZero) {
        matrix[i][0] = 0;
        steps.push({
          id: stepId++,
          description: `用第一列的首格记录第 ${i} 行需要置零；matrix[${i}][0] 变为 0`,
          codeLines: { java: [26], python: [11], golang: [24], javascript: [25] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j], [i, 0]],
          markedRows: firstRowHasZero ? [0] : [],
          markedCols: firstColHasZero ? [0] : [],
          variables: { 'matrix[i][0]': 0 },
          animationType: 'mark',
          arrows: [{ from: [i, j], to: [i, 0], label: '记录行标记', color: '#ef4444', targetLane: 'row' }],
        });

        matrix[0][j] = 0;
        steps.push({
          id: stepId++,
          description: `用第一行的首格记录第 ${j} 列需要置零；matrix[0][${j}] 变为 0`,
          codeLines: { java: [27], python: [12], golang: [25], javascript: [26] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j], [0, j]],
          markedRows: firstRowHasZero ? [0] : [],
          markedCols: firstColHasZero ? [0] : [],
          variables: { 'matrix[0][j]': 0 },
          animationType: 'mark',
          arrows: [{ from: [i, j], to: [0, j], label: '记录列标记', color: '#3b82f6', targetLane: 'column' }],
        });
      }
    }
  }
  
  // 根据第一行和第一列置零
  steps.push({
    id: stepId++,
    description: '开始根据第一行/列的标记，将对应位置置零',
    codeLines: { java: [31], python: [15], golang: [29], javascript: [30] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: firstRowHasZero ? [0] : [],
    markedCols: firstColHasZero ? [0] : [],
    variables: {},
    animationType: 'set-zero',
  });
  
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      const shouldSetZero = matrix[i][0] === 0 || matrix[0][j] === 0;
      const oldValue = matrix[i][j];
      const rowMarked = matrix[i][0] === 0;

      steps.push({
        id: stepId++,
        description: shouldSetZero
          ? `检查 [${i}][${j}]：${rowMarked ? `行标记 [${i}][0]` : `列标记 [0][${j}]`} 为 0，因此该格需要清零`
          : `检查 [${i}][${j}]：行标记和列标记都非 0，因此保留 ${oldValue}`,
        codeLines: { java: [32, 33, 34], python: [16], golang: [30, 31, 32], javascript: [31, 32, 33] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, j], [i, 0], [0, j]],
        markedRows: firstRowHasZero ? [0] : [],
        markedCols: firstColHasZero ? [0] : [],
        variables: { i, j, 'matrix[i][0]': matrix[i][0], 'matrix[0][j]': matrix[0][j] },
        animationType: 'scan',
      });

      if (shouldSetZero && oldValue !== 0) {
        matrix[i][j] = 0;
        steps.push({
          id: stepId++,
          description: `按标记将 [${i}][${j}] 从 ${oldValue} 写为 0，其他单元格暂时不动`,
          codeLines: { java: [35], python: [17], golang: [33], javascript: [34] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j]],
          markedRows: firstRowHasZero ? [0] : [],
          markedCols: firstColHasZero ? [0] : [],
          variables: { i, j, 'matrix[i][j]': 0 },
          animationType: 'set-zero',
          annotations: [{ position: [i, j], text: `${oldValue}→0`, placement: 'top' }],
        });
      }
    }
  }
  
  // 处理第一行：逐格写入，避免一帧同时改变整行
  if (firstRowHasZero) {
    for (let j = 0; j < n; j++) {
      const oldValue = matrix[0][j];
      matrix[0][j] = 0;
      steps.push({
        id: stepId++,
        description: oldValue === 0
          ? `检查第一行 [0][${j}]，它已经是 0，无需改写`
          : `第一行标记要求清零，将 [0][${j}] 从 ${oldValue} 改为 0`,
        codeLines: { java: [42], python: [27], golang: [40], javascript: [41] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[0, j]],
        markedRows: [0],
        markedCols: firstColHasZero ? [0] : [],
        variables: { j, 'matrix[0][j]': 0 },
        animationType: 'set-zero',
        annotations: oldValue === 0 ? undefined : [{ position: [0, j], text: `${oldValue}→0`, placement: 'top' }],
      });
    }
  }

  // 处理第一列：逐格写入，保持每一步只有一个目标单元格
  if (firstColHasZero) {
    for (let i = 0; i < m; i++) {
      const oldValue = matrix[i][0];
      matrix[i][0] = 0;
      steps.push({
        id: stepId++,
        description: oldValue === 0
          ? `检查第一列 [${i}][0]，它已经是 0，无需改写`
          : `第一列标记要求清零，将 [${i}][0] 从 ${oldValue} 改为 0`,
        codeLines: { java: [49], python: [22], golang: [47], javascript: [48] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, 0]],
        markedRows: firstRowHasZero ? [0] : [],
        markedCols: [0],
        variables: { i, 'matrix[i][0]': 0 },
        animationType: 'set-zero',
        annotations: oldValue === 0 ? undefined : [{ position: [i, 0], text: `${oldValue}→0`, placement: 'top' }],
      });
    }
  }
  
  // 完成
  steps.push({
    id: stepId++,
    description: '算法完成！使用O(1)额外空间完成矩阵置零',
    codeLines: { java: [52], python: [27], golang: [50], javascript: [51] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: [],
    markedCols: [],
    variables: {},
    animationType: 'complete',
  });
  
  return steps;
}
