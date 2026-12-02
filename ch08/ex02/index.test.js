import { describe, it, expect } from "vitest";
import { powRecursive, powLoop } from "./index.js";

// 問題8.2 のテスト。
// powRecursive (再帰版) と powLoop (ループ版) について、べき乗の結果を確認する。
// (期待値は、べき乗演算子 ** で書いてよい。テストで使うのは問題ない)

describe("powRecursive", () => {
  it("2 の 10 乗は 1024", () => {
    expect(powRecursive(2, 10)).toEqual(1024);
  });
  it("n が 1 のときは、b そのもの", () => {
    expect(powRecursive(100, 1)).toEqual(100);
  });
  it("n が偶数のとき", () => {
    // 3 の 4 乗 = 81
    expect(powRecursive(3, 4)).toEqual(81);
  });
  it("n が奇数のとき", () => {
    // 3 の 5 乗 = 243
    expect(powRecursive(3, 5)).toEqual(243);
  });
  it("b が 0 のとき", () => {
    expect(powRecursive(0, 5)).toEqual(0);
  });
  it("b が負の数のとき", () => {
    // 偶数乗は正の数、奇数乗は負の数になる
    expect(powRecursive(-2, 4)).toEqual(16);
    expect(powRecursive(-2, 3)).toEqual(-8);
  });
  it("n が大きいときも、** と同じ結果になる", () => {
    // 期待値は、テストなので ** で書いてよい
    expect(powRecursive(2, 30)).toEqual(2 ** 30);
  });
});

describe("powLoop", () => {
  it("2 の 10 乗は 1024", () => {
    expect(powLoop(2, 10)).toEqual(1024);
  });
  it("n が 1 のときは、b そのもの", () => {
    expect(powLoop(100, 1)).toEqual(100);
  });
  it("n が偶数のとき", () => {
    // 3 の 4 乗 = 81
    expect(powLoop(3, 4)).toEqual(81);
  });
  it("n が奇数のとき", () => {
    // 3 の 5 乗 = 243
    expect(powLoop(3, 5)).toEqual(243);
  });
  it("b が 0 のとき", () => {
    expect(powLoop(0, 5)).toEqual(0);
  });
  it("b が負の数のとき", () => {
    // 偶数乗は正の数、奇数乗は負の数になる
    expect(powLoop(-2, 4)).toEqual(16);
    expect(powLoop(-2, 3)).toEqual(-8);
  });
  it("n が大きいときも、** と同じ結果になる", () => {
    // 期待値は、テストなので ** で書いてよい
    expect(powLoop(2, 30)).toEqual(2 ** 30);
  });
});
