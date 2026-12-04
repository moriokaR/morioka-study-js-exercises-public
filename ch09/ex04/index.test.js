import { describe, it, expect } from "vitest";
import {
  ClassWarrior,
  ClassMagicWarrior,
  ProtoWarrior,
  ProtoMagicWarrior,
} from "./index.js";

// 問題9.4 のテスト。
// 戦士の attack は atk の 2 倍、魔法戦士の attack は、それに mgc を足した値。魔法戦士は戦士を継承している(instanceof で確認)。
// class 記法と prototype 記法で、同じ動きをするはずなので、describe.each で同じテストを 2 回ずつ実行する。
//   describe.each([[名前, 戦士, 魔法戦士], ...]) は、各配列の要素を、引数として受け取って、テストを繰り返す。
describe.each([
  ["class", ClassWarrior, ClassMagicWarrior],
  ["prototype", ProtoWarrior, ProtoMagicWarrior],
])("%s", (_name, Warrior, MagicWarrior) => {
  describe("Warrior", () => {
    // atk フィールドに、渡した値が入る
    it("has the atk field", () => {
      const w = new Warrior(10);
      expect(w.atk).toBe(10);
    });

    // attack は、atk の 2 倍を返す
    it("returns double of atk by attack", () => {
      const w = new Warrior(10);
      expect(w.attack()).toBe(20);
    });

    // atk が 0 のとき
    it("returns 0 by attack when atk is 0", () => {
      const w = new Warrior(0);
      expect(w.attack()).toBe(0);
    });

    // atk を後から変えると、attack の結果も変わる
    it("reflects the change of atk", () => {
      const w = new Warrior(10);
      w.atk = 20;
      expect(w.attack()).toBe(40);
    });
  });

  describe("MagicWarrior", () => {
    // atk と mgc の両方のフィールドに、渡した値が入る
    it("has the atk and mgc fields", () => {
      const m = new MagicWarrior(10, 5);
      expect(m.atk).toBe(10);
      expect(m.mgc).toBe(5);
    });

    // attack は、戦士としての attack(atk の 2 倍)に mgc を足した値を返す
    it("returns double of atk plus mgc by attack", () => {
      const m = new MagicWarrior(10, 5);
      expect(m.attack()).toBe(25);
    });

    // mgc が 0 のとき、戦士と同じ値になる
    it("returns the same value as Warrior when mgc is 0", () => {
      const m = new MagicWarrior(10, 0);
      expect(m.attack()).toBe(20);
    });

    // 魔法戦士は、戦士を継承している
    it("is an instance of Warrior", () => {
      const m = new MagicWarrior(10, 5);
      expect(m instanceof MagicWarrior).toBe(true);
      expect(m instanceof Warrior).toBe(true);
    });

    // 戦士は、魔法戦士ではない
    it("is not an instance of MagicWarrior when it is a Warrior", () => {
      const w = new Warrior(10);
      expect(w instanceof MagicWarrior).toBe(false);
    });
  });
});
