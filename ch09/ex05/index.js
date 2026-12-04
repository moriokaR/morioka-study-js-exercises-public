// 問題9.5: instanceof と等価な関数 instanceOf(object, constructor)(関数内では instanceof を使わない)。
//
// [解説] instanceof は何を調べているか
//   object instanceof constructor は、
//   「object のプロトタイプチェーンの途中に、constructor.prototype があるか」を調べている。
//
//   プロトタイプチェーンとは、「自分が持っていないものを、聞きに行く先」を、上へ上へとたどった道のこと(9.4 参照)。
//   例: class B extends A、class C extends B のとき、new C() のプロトタイプチェーンは次の道になる。
//     new C() のインスタンス
//       → C.prototype      (1 つ上)
//       → B.prototype      (さらに上)
//       → A.prototype      (さらに上)
//       → Object.prototype (さらに上)
//       → null             (行き止まり。ここから上はない)
//   この道を、インスタンスの 1 つ上から、上に登っていく。
//   登る途中で、constructor.prototype と同じものに出会えば true(例: A.prototype)。
//   null(行き止まり)まで登って、出会えなければ false(例: 継承関係のない Other.prototype)。
//
//   向きがある: new A() の道は A.prototype → Object.prototype → null で、B.prototype を通らない。
//   だから、new A() instanceof B は false(親のインスタンスは、子のクラスの仲間ではない)。
export function instanceOf(object, constructor) {
  // 数値や文字列などのプリミティブ値、null、undefined は、instanceof では常に false になる。
  // 先に弾いておく必要がある理由:
  //   - Object.getPrototypeOf(1) は、Number.prototype を返してしまう(そのまま登ると、true になりうる)。
  //   - Object.getPrototypeOf(null) と undefined は、エラーになる。
  // typeof が "object" でも "function" でもないものは、プリミティブ値(数値、文字列、真偽値、undefined など)。
  // ただし、typeof null は "object" になるので、null は別に調べる必要がある。
  // 関数は typeof が "function" で、オブジェクトの一種なので、弾かない(() => {} instanceof Function は true)。
  if (
    object === null ||
    (typeof object !== "object" && typeof object !== "function")
  ) {
    return false;
  }

  // プロトタイプチェーンを、1 つずつ登っていく。
  // Object.getPrototypeOf(x) は、x の 1 つ上のプロトタイプを返す(行き止まりのときは null)。
  // まず、object の 1 つ上(object 自身ではなく、そのプロトタイプ)から始める。
  let proto = Object.getPrototypeOf(object);
  // proto が null になる(行き止まりに着く)まで繰り返す。
  // Object.create(null) で作ったオブジェクトは、最初から null なので、一度も回らずに false になる。
  while (proto !== null) {
    // 今いる場所が、探している constructor.prototype と同じなら、チェーンの途中にあった(true)。
    // 比較は ===(同じオブジェクトか)。中身が同じかどうかではなく、同じ 1 つのオブジェクトかを見る。
    if (proto === constructor.prototype) {
      return true;
    }
    // 見つからなければ、1 つ上に登る。
    proto = Object.getPrototypeOf(proto);
  }
  // 行き止まり(null)まで登っても、見つからなかった。
  return false;
}

// 補足: 本物の instanceof との違い(この関数では、そこまでは再現していない)
//   - 本物は、constructor に Symbol.hasInstance というメソッドがあれば、それを呼んで判定する。
//     (例: class Even { static [Symbol.hasInstance](n) { return n % 2 === 0; } } のとき、2 instanceof Even は true)
//   - 本物は、constructor が関数でないとき(例: ({}) instanceof 1)、TypeError を投げる。
