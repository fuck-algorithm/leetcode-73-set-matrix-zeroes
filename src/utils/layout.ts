/**
 * 矩阵演示的统一坐标布局。
 * 所有坐标都相对于完整内容区左上角，矩阵、标记泳道、索引和箭头共用此坐标系。
 */
export const LAYOUT = {
  cellGap: 2,
  rowLaneGap: 16,
  colLaneGap: 14,
  rowTitleWidth: 64,
  colTitleHeight: 40,
  indexLabelGap: 8,
  descHeight: 36,
  descGap: 18,
  safePadding: 24,
} as const;

export interface CanvasLayout {
  cellSize: number;
  matrixWidth: number;
  matrixHeight: number;
  matrixX: number;
  matrixY: number;
  rowMarkX: number;
  colMarkY: number;
  totalWidth: number;
  totalHeight: number;
  descY: number;
}

export function computeLayout(
  availWidth: number,
  availHeight: number,
  rows: number,
  cols: number,
  hasRowMark: boolean,
  hasColMark: boolean,
): CanvasLayout {
  const safeWidth = Math.max(1, availWidth - LAYOUT.safePadding * 2);
  const safeHeight = Math.max(1, availHeight - LAYOUT.safePadding * 2);
  const rowLaneWidth = hasRowMark ? LAYOUT.rowTitleWidth + LAYOUT.rowLaneGap : 0;
  const colLaneHeight = hasColMark ? LAYOUT.colTitleHeight + LAYOUT.colLaneGap + 14 : 0;
  const descSpace = LAYOUT.descHeight + LAYOUT.descGap + (hasColMark ? 20 : 0);
  const cellSize = Math.max(1, Math.min(
    200,
    (safeWidth - rowLaneWidth) / cols,
    (safeHeight - colLaneHeight - descSpace) / rows,
  ));
  const matrixWidth = cols * cellSize;
  const matrixHeight = rows * cellSize;
  const matrixX = LAYOUT.safePadding + rowLaneWidth;
  const matrixY = LAYOUT.safePadding + colLaneHeight;
  const totalWidth = matrixX + matrixWidth + LAYOUT.safePadding;
  const totalHeight = matrixY + matrixHeight + descSpace + LAYOUT.safePadding;

  return {
    cellSize,
    matrixWidth,
    matrixHeight,
    matrixX,
    matrixY,
    rowMarkX: LAYOUT.safePadding,
    colMarkY: LAYOUT.safePadding,
    totalWidth,
    totalHeight,
    descY: matrixY + matrixHeight + LAYOUT.descGap,
  };
}

export function cellCenter(layout: CanvasLayout, row: number, col: number) {
  return {
    x: layout.matrixX + col * layout.cellSize + layout.cellSize / 2,
    y: layout.matrixY + row * layout.cellSize + layout.cellSize / 2,
  };
}

export function cellOrigin(layout: CanvasLayout, row: number, col: number) {
  return {
    x: layout.matrixX + col * layout.cellSize,
    y: layout.matrixY + row * layout.cellSize,
  };
}
