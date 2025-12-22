import type { DataExample } from '../types';

export const dataExamples: DataExample[] = [
  {
    name: '示例1',
    matrix: [
      [1, 1, 1],
      [1, 0, 1],
      [1, 1, 1]
    ]
  },
  {
    name: '示例2',
    matrix: [
      [0, 1, 2, 0],
      [3, 4, 5, 2],
      [1, 3, 1, 5]
    ]
  },
  {
    name: '单个0',
    matrix: [
      [1, 2, 3],
      [4, 0, 6],
      [7, 8, 9]
    ]
  },
  {
    name: '多个0',
    matrix: [
      [1, 0, 3, 4],
      [5, 6, 0, 8],
      [9, 10, 11, 12],
      [0, 14, 15, 16]
    ]
  },
  {
    name: '全1',
    matrix: [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1]
    ]
  }
];

// 生成随机合法矩阵
export function generateRandomMatrix(): number[][] {
  const rows = Math.floor(Math.random() * 4) + 2; // 2-5行
  const cols = Math.floor(Math.random() * 4) + 2; // 2-5列
  
  const matrix: number[][] = [];
  
  for (let i = 0; i < rows; i++) {
    const row: number[] = [];
    for (let j = 0; j < cols; j++) {
      // 20%概率生成0，80%概率生成1-9的随机数
      if (Math.random() < 0.2) {
        row.push(0);
      } else {
        row.push(Math.floor(Math.random() * 9) + 1);
      }
    }
    matrix.push(row);
  }
  
  return matrix;
}

// 验证矩阵是否合法
export function validateMatrix(input: string): { valid: boolean; matrix?: number[][]; error?: string } {
  try {
    // 尝试解析JSON
    const parsed = JSON.parse(input);
    
    // 检查是否为数组
    if (!Array.isArray(parsed)) {
      return { valid: false, error: '输入必须是二维数组' };
    }
    
    // 检查是否为空
    if (parsed.length === 0) {
      return { valid: false, error: '矩阵不能为空' };
    }
    
    // 检查行数限制
    if (parsed.length > 200) {
      return { valid: false, error: '行数不能超过200' };
    }
    
    // 检查每行
    const colCount = parsed[0].length;
    if (colCount === 0) {
      return { valid: false, error: '列数不能为0' };
    }
    if (colCount > 200) {
      return { valid: false, error: '列数不能超过200' };
    }
    
    for (let i = 0; i < parsed.length; i++) {
      const row = parsed[i];
      
      if (!Array.isArray(row)) {
        return { valid: false, error: `第${i + 1}行不是数组` };
      }
      
      if (row.length !== colCount) {
        return { valid: false, error: `第${i + 1}行列数不一致` };
      }
      
      for (let j = 0; j < row.length; j++) {
        const val = row[j];
        if (typeof val !== 'number' || !Number.isInteger(val)) {
          return { valid: false, error: `位置[${i}][${j}]的值必须是整数` };
        }
        // 检查范围 -2^31 到 2^31-1
        if (val < -2147483648 || val > 2147483647) {
          return { valid: false, error: `位置[${i}][${j}]的值超出范围` };
        }
      }
    }
    
    return { valid: true, matrix: parsed };
  } catch {
    return { valid: false, error: '输入格式错误，请输入有效的JSON数组' };
  }
}
