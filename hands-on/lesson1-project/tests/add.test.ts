import { add } from '../src/add';

describe('add関数', () => {
  // 正の数の足し算
  it('正の数同士を足し算できる', () => {
    expect(add(2, 3)).toBe(5);
  });

  // 負の数の足し算
  it('負の数を含む足し算ができる', () => {
    expect(add(-1, 5)).toBe(4);
  });

  // ゼロの足し算
  it('ゼロを足しても値が変わらない', () => {
    expect(add(10, 0)).toBe(10);
  });

  // 小数の足し算
  it('小数の足し算ができる', () => {
    expect(add(0.1, 0.2)).toBeCloseTo(0.3);
  });
});
