import { describe, it, expect } from "vitest";
import { TypedMap } from "./index.js";

// 問題9.6 のテスト。
// 型が違えば TypeError になること(toThrow(TypeError) で、エラーの種類を確かめる)、set が TypedMap 自身を返すこと、
// コンポジションなので Map を継承していないこと、を確かめる。
// 型のチェックを行う部分(constructor と set)を中心に確認する。
// 処理を完全に Map に委譲するメソッド(has, delete, clear, keys, values, entries, forEach)は、テストを省略している。
describe("TypedMap", () => {
  // 正しい型なら、set で追加でき、get で取り出せる
  it("sets and gets an entry of the correct types", () => {
    const m = new TypedMap("string", "number");
    m.set("a", 1);
    expect(m.get("a")).toBe(1);
  });

  // キーの型が違うと、TypeError になる
  it("throws TypeError when the key has a wrong type", () => {
    const m = new TypedMap("string", "number");
    expect(() => m.set(1, 1)).toThrow(TypeError);
  });

  // 値の型が違うと、TypeError になる
  it("throws TypeError when the value has a wrong type", () => {
    const m = new TypedMap("string", "number");
    expect(() => m.set("a", "1")).toThrow(TypeError);
  });

  // 型チェックでエラーになったエントリは、追加されない
  it("does not add an entry that failed the type check", () => {
    const m = new TypedMap("string", "number");
    expect(() => m.set("a", "1")).toThrow(TypeError);
    expect(m.size).toBe(0);
  });

  // set は、この TypedMap 自身を返す(メソッドチェーンができる)
  it("returns itself from set, so that calls can be chained", () => {
    const m = new TypedMap("string", "number");
    expect(m.set("a", 1)).toBe(m);
    m.set("a", 1).set("b", 2);
    expect(m.size).toBe(2);
  });

  // 初期の entries を渡せる
  it("accepts initial entries", () => {
    const m = new TypedMap("string", "number", [
      ["a", 1],
      ["b", 2],
    ]);
    expect(m.size).toBe(2);
    expect(m.get("b")).toBe(2);
  });

  // 初期の entries に、型の違うものがあると、TypeError になる
  it("throws TypeError when an initial entry has a wrong type", () => {
    expect(
      () =>
        new TypedMap("string", "number", [
          ["a", 1],
          ["b", "2"],
        ]),
    ).toThrow(TypeError);
  });

  // 型を指定しなければ、どんな型でも入れられる
  it("accepts any type when the types are not specified", () => {
    const m = new TypedMap();
    m.set(1, "a");
    m.set("b", 2);
    expect(m.get(1)).toBe("a");
    expect(m.get("b")).toBe(2);
  });

  // for-of や スプレッド構文で、エントリを取り出せる(委譲した Symbol.iterator の確認)
  it("can be iterated", () => {
    const m = new TypedMap("string", "number");
    m.set("a", 1).set("b", 2);
    expect([...m]).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
  });

  // コンポジションなので、Map を継承していない(継承版の TypedMap は、Map の instanceof が true だった)
  it("is not an instance of Map", () => {
    const m = new TypedMap("string", "number");
    expect(m instanceof Map).toBe(false);
  });
});
