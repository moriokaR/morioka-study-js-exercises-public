import { describe, it, expect } from "vitest";
import { sequenceToObject } from "./index.js";

// 問題8.5 のテスト。
// sequenceToObject について、正常な場合の戻り値と、例外になる場合(個数が偶数でない、
// 奇数番が string でない)を確認する。
// オブジェクトの中身を比べるので toEqual を使う。例外は、関数で包んで toThrow で確認する。
describe("sequenceToObject", () => {
  it("奇数番をキー、偶数番を値にしたオブジェクトを返す", () => {
    expect(sequenceToObject("a", 1, "b", 2)).toEqual({ a: 1, b: 2 });
  });
  it("引数が 0 個のときは、空のオブジェクトを返す", () => {
    // 境界値(0 個)。個数は 0 で偶数なので、例外にならず、空のオブジェクトが返る
    expect(sequenceToObject()).toEqual({});
  });
  it("偶数番の値は、string 以外(数値、null、オブジェクトなど)でもよい", () => {
    // 偶数番(値になるほう)は「任意の値」。型のチェックをされないことを確認する
    expect(sequenceToObject("a", 1, "b", null, "c", { x: 1 })).toEqual({
      a: 1,
      b: null,
      c: { x: 1 },
    });
  });
  it("配列をスプレッド演算子で渡しても、同じ結果になる", () => {
    // ...args は、配列 args の要素を、1 つずつ引数として渡す。
    // sequenceToObject("a", 1, "b", 2) と書いたのと、同じ意味になる
    const args = ["a", 1, "b", 2];
    expect(sequenceToObject(...args)).toEqual({ a: 1, b: 2 });
  });
  it("引数の個数が奇数のときは、例外を発生させる", () => {
    // 例外のテストは、関数 () => ... で包む。
    // (包まないと、expect に渡す前に例外が起きて、テスト自体が落ちる)
    expect(() => sequenceToObject("a", 1, "b")).toThrow();
  });
  it("奇数番の値が string でないときは、例外を発生させる", () => {
    // 1 番目(キー)が数値。個数は偶数なので、「string ではない」ことだけで例外になる
    expect(() => sequenceToObject(1, "a")).toThrow();
    // 3 番目(2 組目のキー)が数値。最初のペアが正しくても、2 組目で例外になる
    expect(() => sequenceToObject("a", 1, 2, 3)).toThrow();
  });
});
