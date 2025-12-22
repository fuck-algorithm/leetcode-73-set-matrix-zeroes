import './ThoughtsModal.css';

interface ThoughtsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThoughtsModal({ isOpen, onClose }: ThoughtsModalProps) {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>算法思路</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <h3>问题分析</h3>
          <p>
            给定一个 m × n 的矩阵，如果一个元素为 0，则将其所在行和列的所有元素都设为 0。
            要求使用原地算法。
          </p>
          
          <h3>规则</h3>
          <p>
            对于 matrix[i][j]，如果 i 行有 0，或者 j 列有 0，那么把 matrix[i][j] 变成 0，
            否则 matrix[i][j] 不变。
          </p>
          
          <h3>方法一：使用额外数组 O(m+n)</h3>
          <ul>
            <li>用一个长为 m 的布尔数组 rowHasZero 记录每一行是否包含 0</li>
            <li>用一个长为 n 的布尔数组 colHasZero 记录每一列是否包含 0</li>
            <li>遍历矩阵，如果 rowHasZero[i]=true 或 colHasZero[j]=true，把 matrix[i][j] 变成 0</li>
          </ul>
          
          <h3>方法二：常数空间 O(1)</h3>
          <ul>
            <li>用第一行和第一列作为标记数组</li>
            <li>额外用两个变量记录第一行和第一列是否原本包含 0</li>
            <li>遍历除第一行/列外的元素，发现 0 就标记到第一行/列</li>
            <li>根据第一行/列的标记，将对应位置置零</li>
            <li>最后处理第一行和第一列</li>
          </ul>
          
          <h3>为什么不能直接置零？</h3>
          <p>
            如果在发现 matrix[i][j]=0 时直接把 i 行 j 列全变成 0，会导致后续遍历时
            误认为这些新的 0 也是原本就存在的，从而错误地将更多行列置零。
          </p>
          
          <h3>复杂度分析</h3>
          <ul>
            <li>时间复杂度：O(mn)，需要遍历整个矩阵两次</li>
            <li>空间复杂度：方法一 O(m+n)，方法二 O(1)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
