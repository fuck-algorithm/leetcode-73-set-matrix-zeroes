import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep, AlgorithmType, Arrow } from '../types';
import { cellCenter, cellOrigin, computeLayout, LAYOUT } from '../utils/layout';
import './Canvas.css';

interface CanvasProps {
  step: AlgorithmStep | null;
  algorithm: AlgorithmType;
}

type CanvasGroup = d3.Selection<SVGGElement, unknown, SVGSVGElement, unknown>;

function cellFill(row: number, col: number, value: number, algorithm: AlgorithmType, rows: Set<number>, cols: Set<number>, focus: Set<string>) {
  if (focus.has(`${row}:${col}`)) return '#fbbf24';
  if (algorithm === 'constant-space' && ((row === 0 && rows.has(0)) || (col === 0 && cols.has(0)))) return '#0f766e';
  if (value === 0) return '#b91c1c';
  if (rows.has(row) || cols.has(col)) return '#334155';
  return '#1e293b';
}

function drawArrows(group: CanvasGroup, arrows: Arrow[], layout: ReturnType<typeof computeLayout>) {
  const defs = group.selectAll<SVGDefsElement, string>('.matrix-defs').data(['defs']).join('defs').attr('class', 'matrix-defs');
  const marker = defs.selectAll<SVGMarkerElement, string>('#matrix-arrowhead').data(['arrow']).join('marker')
    .attr('id', 'matrix-arrowhead').attr('viewBox', '0 -5 10 10').attr('refX', 8).attr('refY', 0)
    .attr('markerWidth', 6).attr('markerHeight', 6).attr('orient', 'auto');
  marker.selectAll<SVGPathElement, string>('path').data(['arrow']).join('path')
    .attr('d', 'M0,-5L10,0L0,5').attr('fill', 'context-stroke');

  const positioned = arrows.map((arrow, index) => {
    const start = cellCenter(layout, arrow.from[0], arrow.from[1]);
    const cellEnd = cellCenter(layout, arrow.to[0], arrow.to[1]);
    const end = arrow.targetLane === 'row'
      ? { x: layout.rowMarkX + Math.min(48, layout.cellSize * 0.8) / 2, y: start.y }
      : arrow.targetLane === 'column'
        ? { x: cellEnd.x, y: layout.matrixY - LAYOUT.colTitleHeight + 9 }
        : cellEnd;
    const length = Math.hypot(end.x - start.x, end.y - start.y) || 1;
    const ux = (end.x - start.x) / length;
    const uy = (end.y - start.y) / length;
    const inset = layout.cellSize * 0.43;
    const laneInset = arrow.targetLane ? 10 : inset;
    return {
      ...arrow,
      id: `${arrow.from.join(':')}-${arrow.to.join(':')}-${arrow.targetLane ?? 'cell'}-${index}`,
      x1: start.x + ux * inset, y1: start.y + uy * inset,
      x2: end.x - ux * laneInset, y2: end.y - uy * laneInset,
    };
  }).filter(arrow => Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1) > 0);
  const layer = group.selectAll<SVGGElement, string>('.matrix-arrows').data(['arrows']).join('g').attr('class', 'matrix-arrows');
  layer.selectAll<SVGLineElement, typeof positioned[number]>('line').data(positioned, arrow => arrow.id).join('line')
    .attr('x1', arrow => arrow.x1).attr('y1', arrow => arrow.y1).attr('x2', arrow => arrow.x2).attr('y2', arrow => arrow.y2)
    .attr('stroke', arrow => arrow.color ?? '#fbbf24').attr('stroke-width', 2.5).attr('marker-end', 'url(#matrix-arrowhead)');
  layer.selectAll<SVGTextElement, typeof positioned[number]>('text').data(positioned.filter(arrow => arrow.label), arrow => arrow.id).join('text')
    .attr('x', arrow => (arrow.x1 + arrow.x2) / 2).attr('y', arrow => (arrow.y1 + arrow.y2) / 2 - 5)
    .attr('text-anchor', 'middle').attr('fill', arrow => arrow.color ?? '#fbbf24')
    .attr('font-size', Math.min(11, layout.cellSize * 0.24)).attr('paint-order', 'stroke')
    .attr('stroke', '#0f172a').attr('stroke-width', 4).text(arrow => arrow.label ?? '');
}

function drawFrame(root: CanvasGroup, step: AlgorithmStep, algorithm: AlgorithmType, layout: ReturnType<typeof computeLayout>) {
  const { cellSize, matrixX, matrixY } = layout;
  const matrix = step.matrix;
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rowMarks = new Set(step.markedRows);
  const colMarks = new Set(step.markedCols);
  const focus = new Set(step.highlightCells.map(([row, col]) => `${row}:${col}`));
  const lane = root.selectAll<SVGGElement, string>('.matrix-lanes').data(['lanes']).join('g').attr('class', 'matrix-lanes');

  if (algorithm === 'extra-space') {
    lane.selectAll<SVGTextElement, string>('.lane-title').data(['row', 'column']).join('text')
      .attr('class', 'lane-title').attr('x', name => name === 'row' ? layout.rowMarkX : matrixX + layout.matrixWidth / 2)
      .attr('y', name => name === 'row' ? matrixY - 8 : matrixY - LAYOUT.colTitleHeight - 7)
      .attr('text-anchor', name => name === 'column' ? 'middle' : 'start').attr('fill', '#94a3b8').attr('font-size', 10)
      .text(name => name === 'row' ? 'rowHasZero' : 'colHasZero');
    lane.selectAll<SVGRectElement, number>('.row-marker').data(d3.range(rows)).join('rect')
      .attr('class', 'row-marker').attr('x', layout.rowMarkX).attr('y', row => matrixY + row * cellSize)
      .attr('width', Math.min(48, cellSize * 0.8)).attr('height', cellSize - LAYOUT.cellGap).attr('rx', 5)
      .attr('fill', row => rowMarks.has(row) ? '#b45309' : '#334155').attr('stroke', row => rowMarks.has(row) ? '#fbbf24' : '#475569');
    lane.selectAll<SVGTextElement, number>('.row-marker-label').data(d3.range(rows)).join('text')
      .attr('class', 'row-marker-label').attr('x', layout.rowMarkX + Math.min(48, cellSize * 0.8) / 2)
      .attr('y', row => matrixY + row * cellSize + cellSize / 2 + 4).attr('text-anchor', 'middle')
      .attr('fill', '#f8fafc').attr('font-size', Math.min(12, cellSize * 0.32)).text(row => rowMarks.has(row) ? 'T' : 'F');
    lane.selectAll<SVGRectElement, number>('.col-marker').data(d3.range(cols)).join('rect')
      .attr('class', 'col-marker').attr('x', col => matrixX + col * cellSize).attr('y', matrixY - LAYOUT.colTitleHeight)
      .attr('width', cellSize - LAYOUT.cellGap).attr('height', Math.min(18, LAYOUT.colTitleHeight - 4)).attr('rx', 5)
      .attr('fill', col => colMarks.has(col) ? '#b45309' : '#334155').attr('stroke', col => colMarks.has(col) ? '#fbbf24' : '#475569');
    lane.selectAll<SVGTextElement, number>('.col-marker-label').data(d3.range(cols)).join('text')
      .attr('class', 'col-marker-label').attr('x', col => matrixX + col * cellSize + cellSize / 2)
      .attr('y', matrixY - LAYOUT.colTitleHeight + 13).attr('text-anchor', 'middle').attr('fill', '#f8fafc')
      .attr('font-size', 10).text(col => colMarks.has(col) ? 'T' : 'F');
  } else {
    lane.selectAll<SVGTextElement, string>('.lane-title').data([]).join('text');
    lane.selectAll<SVGRectElement, number>('.row-marker, .col-marker').data([]).join('rect');
    lane.selectAll<SVGTextElement, number>('.row-marker-label, .col-marker-label').data([]).join('text');
  }

  const cells = matrix.flatMap((values, row) => values.map((value, col) => ({ row, col, value })));
  const cellLayer = root.selectAll<SVGGElement, string>('.matrix-cells').data(['cells']).join('g').attr('class', 'matrix-cells');
  const cellGroups = cellLayer.selectAll<SVGGElement, typeof cells[number]>('.matrix-cell')
    .data(cells, cell => `${cell.row}:${cell.col}`).join('g').attr('class', 'matrix-cell')
    .attr('transform', cell => {
      const point = cellOrigin(layout, cell.row, cell.col);
      return `translate(${point.x},${point.y})`;
    });
  cellGroups.selectAll<SVGRectElement, typeof cells[number]>('rect').data(cell => [cell]).join('rect')
    .attr('width', cellSize - LAYOUT.cellGap).attr('height', cellSize - LAYOUT.cellGap)
    .attr('rx', Math.min(7, cellSize * 0.12)).attr('fill', cell => cellFill(cell.row, cell.col, cell.value, algorithm, rowMarks, colMarks, focus))
    .attr('stroke', cell => focus.has(`${cell.row}:${cell.col}`) ? '#fbbf24' : '#64748b')
    .attr('stroke-width', cell => focus.has(`${cell.row}:${cell.col}`) ? 3 : 1);
  cellGroups.selectAll<SVGTextElement, typeof cells[number]>('text').data(cell => [cell]).join('text')
    .attr('x', cellSize / 2).attr('y', cellSize / 2 + Math.min(5, cellSize * 0.12))
    .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
    .attr('fill', cell => focus.has(`${cell.row}:${cell.col}`) ? '#111827' : '#f8fafc')
    .attr('font-size', Math.min(20, cellSize * 0.36)).attr('font-weight', 650).text(cell => cell.value);
  root.selectAll<SVGTextElement, number>('.column-index').data(d3.range(cols)).join('text')
    .attr('class', 'column-index').attr('x', col => matrixX + col * cellSize + cellSize / 2).attr('y', matrixY - 5)
    .attr('text-anchor', 'middle').attr('fill', '#94a3b8').attr('font-size', Math.min(12, cellSize * 0.24)).text(col => `[${col}]`);
  root.selectAll<SVGTextElement, number>('.row-index').data(d3.range(rows)).join('text')
    .attr('class', 'row-index').attr('x', matrixX - 8).attr('y', row => matrixY + row * cellSize + cellSize / 2 + 4)
    .attr('text-anchor', 'end').attr('fill', '#94a3b8').attr('font-size', Math.min(12, cellSize * 0.24)).text(row => `[${row}]`);

  drawArrows(root, step.arrows ?? [], layout);
  const annotations = step.annotations ?? [];
  root.selectAll<SVGTextElement, typeof annotations[number]>('.matrix-annotation')
    .data(annotations, annotation => `${annotation.position.join(':')}-${annotation.text}`).join('text')
    .attr('class', 'matrix-annotation').attr('x', annotation => cellCenter(layout, ...annotation.position).x)
    .attr('y', annotation => {
      const center = cellCenter(layout, ...annotation.position);
      return annotation.placement === 'bottom' ? center.y + cellSize * 0.65 : center.y - cellSize * 0.55;
    }).attr('text-anchor', 'middle').attr('fill', '#fde68a').attr('font-size', Math.min(11, cellSize * 0.23))
    .attr('paint-order', 'stroke').attr('stroke', '#0f172a').attr('stroke-width', 3).text(annotation => annotation.text);
  root.selectAll<SVGTextElement, string>('.step-description').data([step.description]).join('text')
    .attr('class', 'step-description').attr('x', layout.totalWidth / 2).attr('y', layout.descY)
    .attr('text-anchor', 'middle').attr('fill', '#e2e8f0').attr('font-size', Math.min(14, cellSize * 0.28))
    .text(description => description);
}

export function Canvas({ step, algorithm }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const resetView = useCallback(() => {
    if (svgRef.current && zoomRef.current) d3.select(svgRef.current).transition().duration(180).call(zoomRef.current.transform, d3.zoomIdentity);
  }, []);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !step?.matrix.length || !step.matrix[0]?.length) return;
    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const root = svg.selectAll<SVGGElement, string>('.canvas-content').data(['canvas']).join('g').attr('class', 'canvas-content') as unknown as CanvasGroup;
    let resizeFrame = 0;
    const render = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      svg.attr('viewBox', `0 0 ${width} ${height}`).attr('preserveAspectRatio', 'xMidYMid meet');
      const layout = computeLayout(width, height, step.matrix.length, step.matrix[0].length,
        algorithm === 'extra-space', algorithm === 'extra-space');
      const scale = Math.min(1, width / layout.totalWidth, height / layout.totalHeight);
      const baseX = (width - layout.totalWidth * scale) / 2;
      const baseY = (height - layout.totalHeight * scale) / 2;
      const zoom = d3.zoomTransform(svgRef.current!);
      root.attr('transform', `translate(${baseX + zoom.x},${baseY + zoom.y}) scale(${scale * zoom.k})`);
      drawFrame(root, step, algorithm, layout);
      container.dataset.layout = JSON.stringify({ width, height, scale, layout });
    };
    const zoom = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.5, 3]).on('zoom', render);
    zoomRef.current = zoom;
    svg.call(zoom);
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(render);
    });
    observer.observe(container);
    render();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(resizeFrame);
      svg.on('.zoom', null);
    };
  }, [step, algorithm]);

  return <div className="canvas-container" ref={containerRef}>
    <svg ref={svgRef} className="canvas-svg" />
    <button className="reset-view-btn" onClick={resetView}>重置视图</button>
    <div className="canvas-hint">拖拽移动 · 滚轮缩放</div>
  </div>;
}
