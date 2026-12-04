// 問題9.4: RPG の戦士クラスと魔法戦士クラスを、class 記法と prototype 記法の両方で実装する。
// 仕様:
//   - 戦士は、攻撃力 atk フィールドを持つ
//   - 戦士は、攻撃 attack メソッドを持つ。attack は、そのインスタンスの atk の 2 倍の値をダメージとして返す
//   - 魔法戦士は、戦士を継承する
//   - 魔法戦士は、魔力 mgc フィールドを持つ
//   - 魔法戦士の attack は、戦士としての attack の値に、そのインスタンスの mgc の値を加算した値を返す
//
// 同じ内容を、2 通りの書き方で作る。裏では、どちらも同じ「プロトタイプ」の仕組みで動いている。
// (class 記法は、prototype 記法を読みやすくした書き方。詳しくは、2 の prototype 記法の解説を参照)

// ---------- 1. class 記法 ----------
export class ClassWarrior {
  constructor(atk) {
    // new ClassWarrior(atk) のとき、this は、作られるインスタンス。atk フィールドに、受け取った値を入れる。
    this.atk = atk;
  }

  attack() {
    // このインスタンスの atk の 2 倍を返す。
    return this.atk * 2;
  }
}

// extends で、ClassWarrior を継承する。
export class ClassMagicWarrior extends ClassWarrior {
  constructor(atk, mgc) {
    // 継承したクラスのコンストラクタでは、this を使う前に、super(...) で親のコンストラクタを呼ぶ必要がある。
    // 親(ClassWarrior)のコンストラクタには、atk を渡す(これで this.atk が入る)。
    super(atk);
    this.mgc = mgc;
  }

  attack() {
    // super.attack() で、親(戦士)の attack を呼べる。それに、このインスタンスの mgc を足す。
    return super.attack() + this.mgc;
  }
}

// ---------- 2. prototype 記法 ----------
// class を使わずに、コンストラクタ関数と、prototype にメソッドを追加する形で書く。
//
// [解説] prototype 記法とは
//
// (1) プロトタイプとは「自分が持っていないものを、聞きに行く先」
//   JavaScript のオブジェクトは、プロトタイプという別のオブジェクトを 1 つ覚えている。
//   obj.foo と書いたとき、obj 自身が foo を持っていなければ、プロトタイプに foo を探しに行く。
//   なければ、そのプロトタイプのプロトタイプ…と、順にたどる(プロトタイプチェーン)。
//   最後(Object.prototype の先)は null で、そこにもなければ undefined になる。
//   (6 章で触れた、Object.create や Object.getPrototypeOf の仕組みと同じ)
//
// (2) コンストラクタ関数と prototype
//   function ProtoWarrior(atk) { ... } のような関数を、new で呼ぶと、クラスのように使える。
//   関数には、prototype というプロパティがあり(例: ProtoWarrior.prototype)、
//   new ProtoWarrior(...) で作られたインスタンスは、この ProtoWarrior.prototype を、
//   「自分のプロトタイプ(聞きに行く先)」として覚える。
//   - フィールド(インスタンスごとに違う値)は、コンストラクタ関数の中で、this.atk = ... と入れる。
//   - メソッド(全員で共通の処理)は、ProtoWarrior.prototype に入れる。
//     インスタンス自身はメソッドを持たず、プロトタイプから見つけて使う。だから、インスタンスをいくつ作っても、
//     メソッドは 1 つを共有する(new ProtoWarrior(1).attack === new ProtoWarrior(2).attack は true)。
//
// (3) new が裏でやっていること(new ProtoWarrior(10) の場合)
//   1. 空のオブジェクトを作り、そのプロトタイプを ProtoWarrior.prototype にする(Object.create(ProtoWarrior.prototype) と同じ)
//   2. ProtoWarrior を、this をその新しいオブジェクトにして呼ぶ(this.atk = 10 が、そのオブジェクトに入る)
//   3. そのオブジェクトを返す
//
// (4) 継承は、プロトタイプチェーンをつなぐことで作る
//   魔法戦士(ProtoMagicWarrior)のインスタンスは、次の順に、聞きに行く。
//     インスタンス自身(atk, mgc)
//       → ProtoMagicWarrior.prototype(魔法戦士の attack)
//       → ProtoWarrior.prototype(戦士の attack)
//       → Object.prototype
//   これをつなぐために、次の 2 つが要る。
//   a. フィールドの継承: 子のコンストラクタの中で、ProtoWarrior.call(this, atk) と書く。
//      親のコンストラクタを、this を今のインスタンスにして呼ぶことで、this.atk が入る。
//      (これを書かないと、atk が入らず、attack は NaN になる)
//   b. メソッドの継承: ProtoMagicWarrior.prototype = Object.create(ProtoWarrior.prototype) と書く。
//      親の prototype をプロトタイプに持つ、新しいオブジェクトを、子の prototype にする。
//      これで、子のインスタンスが、親のメソッドを聞きに行けるようになる。
//
// (5) class 記法との対応
//     class 記法                          prototype 記法
//     class A { ... }                     function A(...) { ... }
//     constructor(n) { ... }              関数 A の本体
//     クラスの中の hello() { ... }        A.prototype.hello = function () { ... }
//     class B extends A                   B.prototype = Object.create(A.prototype) と A.call(this, ...)
//     super(n)                            A.call(this, n)
//     super.hello()                       A.prototype.hello.call(this)
export function ProtoWarrior(atk) {
  // new ProtoWarrior(atk) で呼ばれたとき、this は、作られるインスタンス。
  this.atk = atk;
}

// メソッドは、コンストラクタ関数の prototype に追加する(インスタンスで共有される)。
ProtoWarrior.prototype.attack = function () {
  return this.atk * 2;
};

export function ProtoMagicWarrior(atk, mgc) {
  // 親のコンストラクタを、this を指定して呼ぶ(解説の (4) a)。
  // call は 8.7 で出てきた、this を指定して関数を呼ぶメソッド。
  // これで、親の処理の中の this.atk = atk が、このインスタンスに対して実行される。
  ProtoWarrior.call(this, atk);
  this.mgc = mgc;
}

// 子の prototype を、親の prototype を元にしたオブジェクトに置き換えて、継承する(解説の (4) b)。
// Object.create(親の prototype) は、親の prototype を、プロトタイプとして持つ、新しいオブジェクトを作る。
ProtoMagicWarrior.prototype = Object.create(ProtoWarrior.prototype);
// prototype を置き換えると、constructor が、親(ProtoWarrior)を指したままになるので、元に戻しておく。
// (戻さなくても attack や instanceof は動くが、new ProtoMagicWarrior().constructor が、親になってしまう)
ProtoMagicWarrior.prototype.constructor = ProtoMagicWarrior;

ProtoMagicWarrior.prototype.attack = function () {
  // 親(戦士)の attack を、this を指定して呼ぶ(class 版の super.attack() に当たる)。
  // .call(this) を付けないと、親の attack の中の this.atk が、このインスタンスの atk にならない。
  // それに、このインスタンスの mgc を足す。
  return ProtoWarrior.prototype.attack.call(this) + this.mgc;
};
