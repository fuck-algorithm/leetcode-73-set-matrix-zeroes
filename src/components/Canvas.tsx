import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep, AlgorithmType } from '../types';
import './Canvas.css';

interface CanvasProps {
  step: AlgorithmStep | null;
  algorithm: AlgorithmType;
}

export function Canvas({ step, algorithm }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  
  const resetView = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, []);
  
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !step) return;
    
    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    svg.attr('width', width).attr('height', height);
    
    // 清除之前的内容
    svg.selectAll('*').remove();
    
    // 创建主组，应用变换
    const mainGroup = svg.append('g')
      .attr('transform', `translate(${width/2 + transform.x}, ${height/2 + transform.y}) scale(${transform.scale})`);
    
    const matrix = step.matrix;
    const m = matrix.length;
    const n = matrix[0].length;
    
    // 计算单元格大小
    const cellSize = Math.min(60, Math.min((width - 200) / (n + 2), (height - 150) / (m + 2)));
    const matrixWidth = n * cellSize;
    const matrixHeight = m * cellSize;
    
    // 绘制矩阵
    const matrixGroup = mainGroup.append('g')
      .attr('transform', `translate(${-matrixWidth/2}, ${-matrixHeight/2})`);
    
    // 绘制行标记（rowHasZero）
    if (algorithm === 'extra-space') {
      const rowMarkGroup = matrixGroup.append('g')
        .attr('transform', `translate(${-cellSize * 1.5}, 0)`);
      
      rowMarkGroup.append('text')
        .attr('x', cellSize / 2)
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .attr('fill', '#94a3b8')
        .attr('font-size', '10px')
        .text('rowHasZero');
      
      for (let i = 0; i < m; i++) {
        const isMarked = step.markedRows.includes(i);
        
        rowMarkGroup.append('rect')
          .attr('x', 0)
          .attr('y', i * cellSize)
          .attr('width', cellSize)
          .attr('height', cellSize)
          .attr('fill', isMarked ? '#ef4444' : '#334155')
          .attr('stroke', '#475569')
          .attr('stroke-width', 1)
          .attr('rx', 4);
        
        rowMarkGroup.append('text')
          .attr('x', cellSize / 2)
          .attr('y', i * cellSize + cellSize / 2 + 4)
          .attr('text-anchor', 'middle')
          .attr('fill', isMarked ? '#fff' : '#94a3b8')
          .attr('font-size', '12px')
          .attr('font-weight', isMarked ? 'bold' : 'normal')
          .text(isMarked ? 'T' : 'F');
      }
    }
    
    // 绘制列标记（colHasZero）
    if (algorithm === 'extra-space') {
      const colMarkGroup = matrixGroup.append('g')
        .attr('transform', `translate(0, ${-cellSize * 1.5})`);
      
      colMarkGroup.append('text')
        .attr('x', -10)
        .attr('y', cellSize / 2 + 4)
        .attr('text-anchor', 'end')
        .attr('fill', '#94a3b8')
        .attr('font-size', '10px')
        .text('colHasZero');
      
      for (let j = 0; j < n; j++) {
        const isMarked = step.markedCols.includes(j);
        
        colMarkGroup.append('rect')
          .attr('x', j * cellSize)
          .attr('y', 0)
          .attr('width', cellSize)
          .attr('height', cellSize)
          .attr('fill', isMarked ? '#3b82f6' : '#334155')
          .attr('stroke', '#475569')
          .attr('stroke-width', 1)
          .attr('rx', 4);
        
        colMarkGroup.append('text')
          .attr('x', j * cellSize + cellSize / 2)
          .attr('y', cellSize / 2 + 4)
          .attr('text-anchor', 'middle')
          .attr('fill', isMarked ? '#fff' : '#94a3b8')
          .attr('font-size', '12px')
          .attr('font-weight', isMarked ? 'bold' : 'normal')
          .text(isMarked ? 'T' : 'F');
      }
    }
    
    // 绘制矩阵单元格
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        const value = matrix[i][j];
        const isHighlighted = step.highlightCells.some(([r, c]) => r === i && c === j);
        const isInMarkedRow = step.markedRows.includes(i);
        const isInMarkedCol = step.markedCols.includes(j);
        const isZero = value === 0;
        
        // 确定单元格颜色
        let fillColor = '#1e293b';
        if (isHighlighted) {
          fillColor = '#fbbf24';
        } else if (isZero) {
          fillColor = '#dc2626';
        } else if (isInMarkedRow || isInMarkedCol) {
          fillColor = '#374151';
        }
        
        // 第一行/列特殊标记（常数空间算法）
        if (algorithm === 'constant-space') {
          if (i === 0 && step.markedRows.includes(0)) {
            fillColor = isHighlighted ? '#fbbf24' : (isZero ? '#dc2626' : '#1d4ed8');
          }
          if (j === 0 && step.markedCols.includes(0)) {
            fillColor = isHighlighted ? '#fbbf24' : (isZero ? '#dc2626' : '#7c3aed');
          }
        }
        
        const cellGroup = matrixGroup.append('g')
          .attr('transform', `translate(${j * cellSize}, ${i * cellSize})`);
        
        cellGroup.append('rect')
          .attr('width', cellSize)
          .attr('height', cellSize)
          .attr('fill', fillColor)
          .attr('stroke', isHighlighted ? '#f59e0b' : '#475569')
          .attr('stroke-width', isHighlighted ? 3 : 1)
          .attr('rx', 4);
        
        cellGroup.append('text')
          .attr('x', cellSize / 2)
          .attr('y', cellSize / 2 + 5)
          .attr('text-anchor', 'middle')
          .attr('fill', isHighlighted ? '#000' : (isZero ? '#fff' : '#e2e8f0'))
          .attr('font-size', '14px')
          .attr('font-weight', isHighlighted || isZero ? 'bold' : 'normal')
          .text(value);
        
        // 行列索引
        if (i === 0) {
          matrixGroup.append('text')
            .attr('x', j * cellSize + cellSize / 2)
            .attr('y', -8)
            .attr('text-anchor', 'middle')
            .attr('fill', '#64748b')
            .attr('font-size', '11px')
            .text(`[${j}]`);
        }
        if (j === 0) {
          matrixGroup.append('text')
            .attr('x', -8)
            .attr('y', i * cellSize + cellSize / 2 + 4)
            .attr('text-anchor', 'end')
            .attr('fill', '#64748b')
            .attr('font-size', '11px')
            .text(`[${i}]`);
        }
      }
    }
    
    // 绘制标注
    if (step.annotations) {
      step.annotations.forEach((annotation) => {
        const [row, col] = annotation.position;
        const x = col * cellSize + cellSize / 2;
        let y = row * cellSize;
        
        if (annotation.placement === 'top') {
          y -= 15;
        } else if (annotation.placement === 'bottom') {
          y += cellSize + 15;
        }
        
        matrixGroup.append('text')
          .attr('x', x)
          .attr('y', y)
          .attr('text-anchor', 'middle')
          .attr('fill', '#fbbf24')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .text(annotation.text);
      });
    }
    
    // 绘制箭头
    if (step.arrows) {
      const defs = svg.append('defs');
      defs.append('marker')
        .attr('id', 'arrowhead')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', '#f59e0b');
      
      step.arrows.forEach((arrow) => {
        const [fromRow, fromCol] = arrow.from;
        const [toRow, toCol] = arrow.to;
        
        const fromX = fromCol * cellSize + cellSize / 2 - matrixWidth / 2;
        const fromY = fromRow * cellSize + cellSize / 2 - matrixHeight / 2;
        const toX = toCol * cellSize + cellSize / 2 - matrixWidth / 2;
        const toY = toRow * cellSize + cellSize / 2 - matrixHeight / 2;
        
        // 计算箭头起点和终点（从单元格边缘开始）
        const dx = toX - fromX;
        const dy = toY - fromY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const offsetStart = cellSize / 2 + 5;
        const offsetEnd = cellSize / 2 + 5;
        
        const startX = fromX + (dx / dist) * offsetStart;
        const startY = fromY + (dy / dist) * offsetStart;
        const endX = toX - (dx / dist) * offsetEnd;
        const endY = toY - (dy / dist) * offsetEnd;
        
        mainGroup.append('line')
          .attr('x1', startX)
          .attr('y1', startY)
          .attr('x2', endX)
          .attr('y2', endY)
          .attr('stroke', arrow.color || '#f59e0b')
          .attr('stroke-width', 2)
          .attr('marker-end', 'url(#arrowhead)');
        
        if (arrow.label) {
          mainGroup.append('text')
            .attr('x', (startX + endX) / 2)
            .attr('y', (startY + endY) / 2 - 8)
            .attr('text-anchor', 'middle')
            .attr('fill', arrow.color || '#f59e0b')
            .attr('font-size', '10px')
            .text(arrow.label);
        }
      });
    }
    
    // 绘制步骤描述
    mainGroup.append('text')
      .attr('x', 0)
      .attr('y', matrixHeight / 2 + 50)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e2e8f0')
      .attr('font-size', '14px')
      .text(step.description);
    
    // 设置拖拽和缩放
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        setTransform({
          x: event.transform.x - width / 2,
          y: event.transform.y - height / 2,
          scale: event.transform.k,
        });
      });
    
    svg.call(zoom);
    
  }, [step, algorithm, transform]);
  
  return (
    <div className="canvas-container" ref={containerRef}>
      <svg ref={svgRef} className="canvas-svg" />
      <button className="reset-view-btn" onClick={resetView}>
        重置视图
      </button>
      <div className="canvas-hint">
        拖拽移动 · 滚轮缩放
      </div>
    </div>
  );
}
