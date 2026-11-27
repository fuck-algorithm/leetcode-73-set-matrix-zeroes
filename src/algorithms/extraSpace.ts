import type { AlgorithmStep } from '../types';

// 深拷贝矩阵
function cloneMatrix(matrix: number[][]): number[][] {
  return matrix.map(row => [...row]);
}

// 生成方法一（O(m+n)额外空间）的算法步骤
export function generateExtraSpaceSteps(inputMatrix: number[][]): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const m = inputMatrix.length;
  const n = inputMatrix[0].length;
  
  const matrix = cloneMatrix(inputMatrix);
  const rowHasZero: boolean[] = new Array(m).fill(false);
  const colHasZero: boolean[] = new Array(n).fill(false);
  
  let stepId = 0;
  
  // 初始化步骤
  steps.push({
    id: stepId++,
    description: '初始化矩阵和辅助数组 rowHasZero、colHasZero',
    codeLines: { java: [3, 4, 5], python: [3, 4, 5], golang: [2, 3, 4], javascript: [2, 3, 4] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: [],
    markedCols: [],
    variables: {
      m,
      n,
      rowHasZero: rowHasZero.map(v => v ? 'T' : 'F').join(','),
      colHasZero: colHasZero.map(v => v ? 'T' : 'F').join(','),
    },
    animationType: 'init',
  });
  
  // 第一阶段：扫描矩阵，记录包含0的行和列
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const isZero = matrix[i][j] === 0;
      
      steps.push({
        id: stepId++,
        description: `扫描位置 [${i}][${j}]，值为 ${matrix[i][j]}${isZero ? '，发现0！标记第' + i + '行和第' + j + '列' : ''}`,
        codeLines: { java: [8, 9, 10, 11, 12], python: [8, 9, 10, 11, 12], golang: [7, 8, 9, 10, 11], javascript: [7, 8, 9, 10, 11] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, j]],
        markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
        markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
        variables: {
          i,
          j,
          'matrix[i][j]': matrix[i][j],
          rowHasZero: rowHasZero.map(v => v ? 'T' : 'F').join(','),
          colHasZero: colHasZero.map(v => v ? 'T' : 'F').join(','),
        },
        animationType: 'scan',
        annotations: isZero ? [
          { position: [i, j], text: '发现0', placement: 'top' }
        ] : undefined,
      });
      
      if (isZero) {
        rowHasZero[i] = true;
        steps.push({
          id: stepId++,
          description: `发现 [${i}][${j}] 为 0，先将 rowHasZero[${i}] 设为 true，记住第 ${i} 行需要清零`,
          codeLines: { java: [11], python: [11], golang: [10], javascript: [10] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j]],
          markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          variables: {
            i,
            j,
            rowHasZero: rowHasZero.map(v => v ? 'T' : 'F').join(','),
            colHasZero: colHasZero.map(v => v ? 'T' : 'F').join(','),
          },
          animationType: 'mark',
          arrows: [{ from: [i, j], to: [i, 0], label: '记录行标记', color: '#ef4444', targetLane: 'row' }],
        });

        colHasZero[j] = true;
        steps.push({
          id: stepId++,
          description: `接着将 colHasZero[${j}] 设为 true，记住第 ${j} 列也需要清零`,
          codeLines: { java: [12], python: [12], golang: [11], javascript: [11] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j]],
          markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          variables: {
            i,
            j,
            rowHasZero: rowHasZero.map(v => v ? 'T' : 'F').join(','),
            colHasZero: colHasZero.map(v => v ? 'T' : 'F').join(','),
          },
          animationType: 'mark',
          arrows: [{ from: [i, j], to: [0, j], label: '记录列标记', color: '#3b82f6', targetLane: 'column' }],
        });
      }
    }
  }
  
  // 扫描完成总结
  steps.push({
    id: stepId++,
    description: `第一阶段完成：已记录所有包含0的行和列`,
    codeLines: { java: [15], python: [13], golang: [14], javascript: [14] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
    markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
    variables: {
      rowHasZero: rowHasZero.map(v => v ? 'T' : 'F').join(','),
      colHasZero: colHasZero.map(v => v ? 'T' : 'F').join(','),
    },
    animationType: 'mark',
  });
  
  // 第二阶段：根据标记置零
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const shouldSetZero = rowHasZero[i] || colHasZero[j];
      const oldValue = matrix[i][j];
      const reason = rowHasZero[i] ? `第 ${i} 行已标记` : `第 ${j} 列已标记`;

      steps.push({
        id: stepId++,
        description: shouldSetZero
          ? `检查 [${i}][${j}]：${reason}，该位置需要置零`
          : `检查 [${i}][${j}]：第 ${i} 行和第 ${j} 列都未标记，保留 ${oldValue}`,
        codeLines: { java: [18, 19, 20], python: [15, 16], golang: [17, 18, 19], javascript: [17, 18, 19] },
        matrix: cloneMatrix(matrix),
        highlightCells: [[i, j]],
        markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
        markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
        variables: { i, j, 'rowHasZero[i]': rowHasZero[i], 'colHasZero[j]': colHasZero[j] },
        animationType: 'scan',
      });

      if (shouldSetZero && oldValue !== 0) {
        matrix[i][j] = 0;
        steps.push({
          id: stepId++,
          description: `根据标记将 [${i}][${j}] 从 ${oldValue} 写为 0，矩阵其余单元格保持不变`,
          codeLines: { java: [21], python: [17], golang: [20], javascript: [20] },
          matrix: cloneMatrix(matrix),
          highlightCells: [[i, j]],
          markedRows: rowHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          markedCols: colHasZero.map((v, idx) => v ? idx : -1).filter(v => v >= 0),
          variables: { i, j, 'matrix[i][j]': 0 },
          animationType: 'set-zero',
          annotations: [{ position: [i, j], text: `${oldValue}→0`, placement: 'top' }],
        });
      }
    }
  }
  
  // 完成
  steps.push({
    id: stepId++,
    description: '算法完成！所有包含0的行和列都已置零',
    codeLines: { java: [24], python: [17], golang: [22], javascript: [22] },
    matrix: cloneMatrix(matrix),
    highlightCells: [],
    markedRows: [],
    markedCols: [],
    variables: {},
    animationType: 'complete',
  });
  
  return steps;
}
