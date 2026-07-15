// src/utils/layout.ts

/**
 * 画布布局计算模块。
 * 统一管理矩阵可视化的所有坐标，杜绝元素重叠堆叠。
 *
 * 坐标系约定：
 * - 原点在矩阵主区域左上角（matrixGroup 内部坐标）
 * - x 轴向右（列方向），y 轴向下（行方向）
 * - 所有分区通过显式 margin/offset 计算，互不重叠
 */

/** 各分区的间距常量（像素），集中管理避免魔法数 */
export const LAYOUT = {
  cellPadding: 6,            // 单元格圆角内边距
  cellGap: 2,               // 单元格间隙
  rowMarkOffset: 28,        // 行标记区与矩阵的水平间距（含标签）
  colMarkOffset: 28,        // 列标记区与矩阵的垂直间距（含标签）
  indexLabelSize: 11,       // 行列索引标签字号
  indexLabelGap: 8,         // 索引标签到单元格的间距
  annotationGap: 14,        // 标注文本到单元格的间距
  arrowPad: 6,              // 箭头起点终点离单元格边缘的留白
  titleHeight: 40,          // 顶部标题区高度
  legendHeight: 44,         // 底部图例区高度
  descHeight: 36,           // 描述区高度
  descGap: 18,               // 描述区与矩阵的垂直间距
} as const;

/**
 * 根据可用宽高与矩阵维度，计算单元格尺寸与各分区布局。
 * 保证矩阵 + 行标记 + 列标记 + 标题 + 图例 + 描述全部容纳不溢出。
 *
 * @param availWidth  画布可用宽度
 * @param availHeight 画布可用高度
 * @param m           矩阵行数
 * @param n           矩阵列数
 * @param hasRowMark  是否绘制行标记区（extra-space 算法为 true）
 * @param hasColMark  是否绘制列标记区
 */
export interface CanvasLayout {
  cellSize: number;
  matrixWidth: number;
  matrixHeight: number;
  /** 矩阵主区域左上角 x（相对原点） */
  matrixX: number;
  /** 矩阵主区域左上角 y（相对原点） */
  matrixY: number;
  /** 行标记区左上角 x */
  rowMarkX: number;
  /** 列标记区左上角 y */
  colMarkY: number;
  /** 整体内容宽度（用于居中） */
  totalWidth: number;
  /** 整体内容高度 */
  totalHeight: number;
  /** 描述文本 y 坐标 */
  descY: number;
}

export function computeLayout(
  availWidth: number,
  availHeight: number,
  m: number,
  n: number,
  hasRowMark: boolean,
  hasColMark: boolean,
): CanvasLayout {
  // 垂直方向预算：标题 + 矩阵 + 描述 + 图例
  const verticalBudget =
    availHeight - LAYOUT.titleHeight - LAYOUT.descHeight - LAYOUT.legendHeight - LAYOUT.descGap * 2;
  // 水平方向预算：矩阵 + 行标记区
  const horizontalBudget = availWidth - (hasRowMark ? LAYOUT.rowMarkOffset * 2 : 0) - 40;

  // 单元格尺寸：受宽高双重约束，取较小者，上限 56
  const cellSize = Math.max(
    18,
    Math.min(
      56,
      Math.min(
        Math.floor(horizontalBudget / n),
        Math.floor(verticalBudget / m),
      ),
    ),
  );

  const matrixWidth = n * cellSize;
  const matrixHeight = m * cellSize;

  // 行标记区在矩阵左侧
  const rowMarkX = hasRowMark ? -LAYOUT.rowMarkOffset - cellSize : 0;
  // 列标记区在矩阵上方
  const colMarkY = hasColMark ? -LAYOUT.colMarkOffset - cellSize : 0;

  const totalWidth = (hasRowMark ? cellSize + LAYOUT.rowMarkOffset : 0) + matrixWidth;
  const totalHeight =
    (hasColMark ? cellSize + LAYOUT.colMarkOffset : 0) + matrixHeight;

  // 矩阵主区域原点偏移：让行/列标记有空间
  const matrixX = hasRowMark ? cellSize + LAYOUT.rowMarkOffset : 0;
  const matrixY = hasColMark ? cellSize + LAYOUT.colMarkOffset : 0;

  const descY = matrixY + matrixHeight + LAYOUT.descGap;

  return {
    cellSize,
    matrixWidth,
    matrixHeight,
    matrixX,
    matrixY,
    rowMarkX,
    colMarkY,
    totalWidth,
    totalHeight,
    descY,
  };
}

/**
 * 计算单元格 (i, j) 中心点坐标（相对原点）。
 * 用于箭头、标注的定位，统一从 layout 推导避免硬编码。
 */
export function cellCenter(layout: CanvasLayout, i: number, j: number): { x: number; y: number } {
  return {
    x: layout.matrixX + j * layout.cellSize + layout.cellSize / 2,
    y: layout.matrixY + i * layout.cellSize + layout.cellSize / 2,
  };
}

/**
 * 计算单元格 (i, j) 左上角坐标（相对原点）。
 */
export function cellOrigin(layout: CanvasLayout, i: number, j: number): { x: number; y: number } {
  return {
    x: layout.matrixX + j * layout.cellSize,
    y: layout.matrixY + i * layout.cellSize,
  };
}
