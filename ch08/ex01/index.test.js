import { describe, it, expect, vi } from "vitest";
import { repeatChar, square, getNow } from "./index.js";

// 問題8.1 のテスト。
// 3つの関数について、戻り値と、(repeatChar では)コンソール出力を確認する。

describe("repeatChar", () => {
  it("文字を n 個含む配列を返す", () => {
    // 配列の中身の比較なので、toBe(参照の比較)ではなく toEqual(中身の比較)を使う
    expect(repeatChar(3, "a")).toEqual(["a", "a", "a"]);
  });
  it("文字を n 回コンソール出力する", () => {
    // console.log の呼び出しを記録するために、spyOn で console.log を「監視」する。
    // (呼び出し自体は、普通に行われる。記録が増えるだけ)
    const spy = vi.spyOn(console, "log");
    repeatChar(3, "a");
    // 呼ばれた回数が 3 回で、引数が "a" だったことを確認する
    expect(spy).toHaveBeenCalledTimes(3);
    expect(spy).toHaveBeenCalledWith("a");
    // 監視をやめて、console.log を元に戻す。
    // (戻さないと、他のテストの console.log の記録と混ざってしまう)
    spy.mockRestore();
  });
  it("n が 0 のときは、空配列を返して、何も出力しない", () => {
    // 境界値(n = 0)のテスト。ここでも spy で、出力の有無を確認する
    const spy = vi.spyOn(console, "log");
    expect(repeatChar(0, "a")).toEqual([]);
    // 一度も呼ばれていないこと
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("square", () => {
  it("正の数の二乗を返す", () => {
    expect(square(2)).toEqual(4);
  });
  it("負の数の二乗を返す", () => {
    // 二乗なので、負の数でも結果は正になる
    expect(square(-2)).toEqual(4);
  });
  it("0 の二乗は 0", () => {
    // 境界値(0)のテスト
    expect(square(0)).toEqual(0);
  });
});

describe("getNow", () => {
  it("now プロパティを持つオブジェクトを返す", () => {
    // オブジェクトに、指定した名前のプロパティがあるかを確認する
    expect(getNow()).toHaveProperty("now");
  });
  it("now は、呼び出した時刻(呼ぶ前から呼んだ後までの間)を表す", () => {
    // 現在時刻は呼ぶたびに変わるので、「ぴったり◯◯」とは書けない。
    // そこで、呼ぶ直前(before)と直後(after)の時刻を記録して、
    // 「before 以上 after 以下」に収まっていることを確認する。
    // (Date オブジェクトは、getTime() でミリ秒の数値にして比較する)
    const before = Date.now();
    const result = getNow();
    const after = Date.now();
    expect(result.now.getTime()).toBeGreaterThanOrEqual(before);
    expect(result.now.getTime()).toBeLessThanOrEqual(after);
  });
});
