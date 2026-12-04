import { describe, it, expect } from "vitest";
import { instanceOf } from "./index.js";

// 問題9.5 のテスト。
// instanceOf は、「object のプロトタイプチェーンの途中に、constructor.prototype があるか」を調べる。
// 最後の it.each では、本物の instanceof と同じ結果になることを、いろいろな組み合わせで確かめる(テストの中では instanceof を使ってよい)。
// 必須のケース: (1) 多段に継承したクラスのインスタンスと、基底クラスのコンストラクタ
//               (2) 継承関係にないインスタンスと、クラスのコンストラクタ
class A {}
class B extends A {} // B は A を継承
class C extends B {} // C は B を継承(つまり、C は A を 2 段で継承)
class Other {} // A, B, C とは、無関係

describe("instanceOf", () => {
  // 自分のクラスのインスタンス
  it("returns true for an instance of its own class", () => {
    expect(instanceOf(new A(), A)).toBe(true);
  });

  // (1) 多段に継承したクラスのインスタンスと、基底クラスのコンストラクタ
  it("returns true for an instance of a multi-level subclass and the base class", () => {
    expect(instanceOf(new C(), A)).toBe(true);
  });

  // 多段の途中のクラス
  it("returns true for an instance and its intermediate class", () => {
    expect(instanceOf(new C(), B)).toBe(true);
  });

  // (2) 継承関係にないインスタンスと、クラスのコンストラクタ
  it("returns false for an instance and an unrelated class", () => {
    expect(instanceOf(new A(), Other)).toBe(false);
    expect(instanceOf(new Other(), A)).toBe(false);
  });

  // 親のインスタンスは、子のクラスではない(向きがある)
  it("returns false for an instance of the base class and a subclass", () => {
    expect(instanceOf(new A(), B)).toBe(false);
  });

  // どのクラスも、最後は Object を継承している
  it("returns true for any object and Object", () => {
    expect(instanceOf(new C(), Object)).toBe(true);
    expect(instanceOf([], Object)).toBe(true);
  });

  // プロトタイプを持たないオブジェクトは、Object のインスタンスではない
  it("returns false for an object without a prototype and Object", () => {
    expect(instanceOf(Object.create(null), Object)).toBe(false);
  });

  // 組み込みのコンストラクタ
  it("works with built-in constructors", () => {
    expect(instanceOf([], Array)).toBe(true);
    expect(instanceOf(new Date(), Date)).toBe(true);
    expect(instanceOf(() => {}, Function)).toBe(true);
    expect(instanceOf(new Map(), Array)).toBe(false);
  });

  // プリミティブ値、null、undefined は、常に false
  it("returns false for primitives, null and undefined", () => {
    expect(instanceOf(1, Number)).toBe(false);
    expect(instanceOf("a", String)).toBe(false);
    expect(instanceOf(null, Object)).toBe(false);
    expect(instanceOf(undefined, Object)).toBe(false);
  });

  // 本物の instanceof と、同じ結果になる
  it.each([
    [new A(), A],
    [new C(), A],
    [new A(), C],
    [new Other(), A],
    [[], Array],
    [{}, Array],
    [1, Number],
    [new Number(1), Number],
  ])("gives the same result as instanceof (%#)", (object, constructor) => {
    expect(instanceOf(object, constructor)).toBe(object instanceof constructor);
  });
});
