// 問題9.1: テストケースを満たすクラス C を作成する。
// クラスが持てるものには、置き場所が 2 種類ある。
//   static(クラス自身に付く):  static method() { ... } → C.method() で呼ぶ
//   インスタンスに付く:         method() { ... }        → new C().method() で呼ぶ
// また、クラスも値の 1 つなので、フィールドに入れられる(クラス式: class { ... })。
// フィールドの名前をわざと C にして、どの C を指しているかを読み解くパズル。
//
// 6 つの式と、書く場所の対応:
//   C.method()               => 1  C の static メソッド
//   new C().method()         => 2  C のインスタンスメソッド
//   C.C.method()             => 3  C の static フィールド C(クラス)の、static メソッド
//   new C.C().method()       => 4  C の static フィールド C(クラス)を new したものの、インスタンスメソッド
//   new C().C.method()       => 5  インスタンスのフィールド C(クラス)の、static メソッド
//   new new C().C().method() => 6  インスタンスのフィールド C(クラス)を new したものの、インスタンスメソッド
export class C {
  // 式 1: C.method()
  static method() {
    return 1;
  }

  // 式 2: new C().method()
  method() {
    return 2;
  }

  // static フィールド C: C 自身が持つ。C.C で取り出せる(中身は、無名のクラス)。
  // クラスなので、そのまま .method() を呼べるし(式 3)、new もできる(式 4)。
  static C = class {
    // 式 3: C.C.method()
    static method() {
      return 3;
    }

    // 式 4: new C.C().method()(new C() を挟まずに、C.C をそのまま new できる)
    method() {
      return 4;
    }
  };

  // インスタンスのフィールド C: new C() で作ったインスタンスが持つ(static ではない)。
  // 取り出すには、先に new C() でインスタンスを作る必要がある。中身は、無名のクラス。
  C = class {
    // 式 5: new C().C.method()
    static method() {
      return 5;
    }

    // 式 6: new new C().C().method()
    // 4 段階に分けると、次のようになる。
    //   const a = new C();      // 1. C のインスタンスを作る
    //   const K = a.C;          // 2. そのフィールド C(クラス)を取り出す
    //   const inst = new K();   // 3. 取り出したクラスを new する
    //   inst.method();          // 4. method を呼ぶ → 6
    method() {
      return 6;
    }
  };
}
