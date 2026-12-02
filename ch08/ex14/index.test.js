import { describe, it, expect, vi } from "vitest";
import { any, catching } from "./index.js";

// 問題8.14 のテスト。
// any: 条件の関数のうち、1 つでも true を返せば true(1 つも渡さなければ false)。
//      受け取った引数は、すべての関数にそのまま渡される。
// catching: 例外が起きなければ、1 つ目の関数の結果をそのまま返す。
//           例外が起きたら、その例外を 2 つ目の関数に渡して、その結果を返す。
// vi.fn() は、呼ばれた回数や、渡された引数を記録するモック関数。
describe("any", () => {
  // 1 つ目の関数が true を返す場合(例: 問題文の isNonZero(42))
  it("returns true when the first function returns true", () => {
    const isNonZero = any(
      (n) => n > 0,
      (n) => n < 0,
    );
    expect(isNonZero(42)).toBe(true);
  });

  // 2 つ目の関数だけが true を返す場合
  it("returns true when only the second function returns true", () => {
    const isNonZero = any(
      (n) => n > 0,
      (n) => n < 0,
    );
    expect(isNonZero(-0.5)).toBe(true);
  });

  // どの関数も true を返さない場合
  it("returns false when no function returns true", () => {
    const isNonZero = any(
      (n) => n > 0,
      (n) => n < 0,
    );
    expect(isNonZero(0)).toBe(false);
  });

  // 関数を 1 つも渡さない場合
  it("returns false when no function is given", () => {
    const none = any();
    expect(none(1)).toBe(false);
  });

  // 複数の引数が、そのまま各関数に渡される(toHaveBeenCalledWith は、渡された引数を並べて確かめる)
  it("passes all arguments to each function", () => {
    const f = vi.fn(() => false);
    const g = vi.fn(() => false);
    any(f, g)(1, 2, 3);
    expect(f).toHaveBeenCalledWith(1, 2, 3);
    expect(g).toHaveBeenCalledWith(1, 2, 3);
  });
});

describe("catching", () => {
  // 例外が発生しない場合は、1 つ目の関数の結果が、そのまま返る(例: 問題文の JSON.parse)
  it("returns the result of the function when no error occurs", () => {
    const safeJsonParse = catching(JSON.parse, (e) => ({
      error: e.toString(),
    }));
    expect(safeJsonParse('{"a": 1}')).toEqual({ a: 1 });
  });

  // 例外が発生した場合は、2 つ目の関数の結果が返る
  it("returns the result of the handler when an error occurs", () => {
    const safe = catching(
      () => {
        throw new Error("boom");
      },
      (e) => e.message,
    );
    expect(safe()).toBe("boom");
  });

  // 2 つ目の関数には、発生した例外が、そのまま渡される(同じオブジェクトであることを確かめる)
  it("passes the thrown error to the handler", () => {
    const error = new Error("boom");
    const handler = vi.fn();
    catching(() => {
      throw error;
    }, handler)();
    expect(handler).toHaveBeenCalledWith(error);
  });

  // 例外が発生しない場合は、2 つ目の関数は呼ばれない(呼ばれた回数が 0)
  it("does not call the handler when no error occurs", () => {
    const handler = vi.fn();
    catching(() => 1, handler)();
    expect(handler).toHaveBeenCalledTimes(0);
  });

  // 引数が、1 つ目の関数に、そのまま渡される
  it("passes arguments to the function", () => {
    const safeAdd = catching(
      (a, b) => a + b,
      () => 0,
    );
    expect(safeAdd(1, 2)).toBe(3);
  });
});
