import { getCache, setCache, isCacheValid } from './db';

const GITHUB_REPO = 'fuck-algorithm/leetcode-73-set-matrix-zeroes';
const CACHE_KEY = 'github-stars';
const CACHE_TTL = 60 * 60 * 1000; // 1小时

export interface GitHubStars {
  count: number;
  fetchedAt: number;
}

export async function getGitHubStars(): Promise<number> {
  // 检查缓存是否有效
  const isValid = await isCacheValid(CACHE_KEY);
  
  if (isValid) {
    const cached = await getCache<GitHubStars>(CACHE_KEY);
    if (cached) return cached.count;
  }
  
  try {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch GitHub stars');
    }
    
    const data = await response.json();
    const stars = data.stargazers_count || 0;
    
    // 保存到缓存
    await setCache(CACHE_KEY, { count: stars, fetchedAt: Date.now() }, CACHE_TTL);
    
    return stars;
  } catch (error) {
    console.error('Error fetching GitHub stars:', error);
    
    // 获取失败时尝试读取过期缓存
    const cached = await getCache<GitHubStars>(CACHE_KEY);
    if (cached) return cached.count;
    
    // 没有缓存则返回默认值
    return 0;
  }
}

export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
