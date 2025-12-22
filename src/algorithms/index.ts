import type { AlgorithmStep, AlgorithmType } from '../types';
import { generateExtraSpaceSteps } from './extraSpace';
import { generateConstantSpaceSteps } from './constantSpace';

export function generateSteps(matrix: number[][], algorithm: AlgorithmType): AlgorithmStep[] {
  if (algorithm === 'extra-space') {
    return generateExtraSpaceSteps(matrix);
  }
  return generateConstantSpaceSteps(matrix);
}

export { generateExtraSpaceSteps, generateConstantSpaceSteps };
