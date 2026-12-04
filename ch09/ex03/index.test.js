import { describe, it, expect } from "vitest";
import { positiveNumber } from "./index.js";

// 問題9.3 のテスト。
// 0 以下の値は、作るときも setX のときもエラーになる(toThrow にエラーのメッセージを渡して、そのメッセージのエラーだけを通す)。
// 外から p.x = -1 と書いても、getX の結果は変わらない(p に新しい x プロパティができるだけ)。
describe("positiveNumber", () => {
  // 正の値で作ると、getX でその値が読める
  it("returns the initial value by getX", () => {
    const p = positiveNumber(5);
    expect(p.getX()).toBe(5);
  });

  // 0 以下の値で作ろうとすると、エラーになる
  it("throws when created with 0 or a negative number", () => {
    expect(() => positiveNumber(0)).toThrow("require : x > 0");
    expect(() => positiveNumber(-1)).toThrow("require : x > 0");
  });

  // setX で、正の値に更新できる
  it("updates the value by setX", () => {
    const p = positiveNumber(5);
    p.setX(10);
    expect(p.getX()).toBe(10);
  });

  // setX で 0 以下の値を渡すと、エラーになり、値は変わらない
  it("throws on setX with 0 or a negative number, and keeps the value", () => {
    const p = positiveNumber(5);
    expect(() => p.setX(0)).toThrow("require : x > 0");
    expect(() => p.setX(-1)).toThrow("require : x > 0");
    expect(p.getX()).toBe(5);
  });

  // 外から p.x = -1 のように書いても、中の値(getX の結果)は変わらない
  it("cannot be changed directly from outside", () => {
    const p = positiveNumber(5);
    p.x = -1;
    expect(p.getX()).toBe(5);
  });

  // 2 つのインスタンスは、お互いの値に影響しない
  it("keeps the value of each instance independent", () => {
    const p1 = positiveNumber(1);
    const p2 = positiveNumber(2);
    p1.setX(100);
    expect(p1.getX()).toBe(100);
    expect(p2.getX()).toBe(2);
  });
});
