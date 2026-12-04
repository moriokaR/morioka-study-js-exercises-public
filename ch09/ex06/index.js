// 問題9.6: 例 9-6 の TypedMap(キーと値の型をチェックする Map)を、継承ではなく、コンポジションで書き換える。
//
// [解説] 継承とコンポジション
//   元の TypedMap(書籍の例 9-6)は、class TypedMap extends Map と、Map を「継承」していた。
//   継承は「～の一種(is-a)」の関係: TypedMap は、Map の一種。get や has など、Map のメソッドを、そのまま引き継ぐ。
//
//   コンポジション(合成)は「～を持っている(has-a)」の関係: Map を継承せず、内部に Map のインスタンスを
//   1 つ持ち(#map)、必要な処理を、そこに任せる(委譲)。TypedMap は、Map の一種ではない。
//   (どちらも、クラスを使った、オブジェクト指向の設計方法。コンポジションも、class で書く)
//
//   違い:
//     - 継承版は、Map のメソッドが、自動で全部使える。コンポジション版は、使いたいものを、自分で書いて委譲する。
//     - 継承版は m instanceof Map が true。コンポジション版は false(Map の一種ではないため)。
//     - 継承は、親クラスの中身に強く依存する。コンポジションは、内部の Map を使うだけなので、依存が弱い。
//       (「継承より、コンポジションを選ぶほうが安全なことが多い」と言われる。9.7 で、継承の危うさを実際に見る)
//
// 元の TypedMap の動き:
//   - new TypedMap(keyType, valueType, entries): keyType, valueType は typeof が返す文字列("number", "string" など)。
//     entries(初期の [キー, 値] の並び)があれば、各要素の型を確認し、違えば TypeError を投げる。
//   - set(key, value): keyType, valueType が指定されていて、型が違えば TypeError を投げる。正しければ、追加する。
//
// [解説] keyType と valueType に、どんな型を指定できるか
//   keyType と valueType には、typeof が返す文字列を指定する。型の確認は typeof key !== keyType のように、
//   「typeof の結果が、指定した文字列と同じか」を比べているだけ。
//
//   指定できる文字列(typeof の結果)と、その型の値の例:
//     "string"    文字列            "abc"
//     "number"    数値              1, 1.5, NaN(整数と小数の区別はない)
//     "boolean"   真偽値            true, false
//     "bigint"    BigInt            1n
//     "symbol"    Symbol            Symbol("s")
//     "undefined" undefined         undefined
//     "function"  関数(クラスも)    () => {}, class A {}
//     "object"    オブジェクト      {}, [], new Date(), null(配列や null も、"object" になる)
//
//   注意点:
//   - "object" と指定すると、{} だけでなく、配列、Date、null も通る(typeof では区別できない)。
//     同様に、「整数だけ」「Date だけ」「ある class のインスタンスだけ」のような指定はできない。
//   - 指定する文字列は、typeof の結果と、完全に一致する必要がある(大文字小文字も区別する)。
//     "Number" や "integer" のように、typeof が返さない文字列を指定すると、どんな値も TypeError になる。
//   - 指定しない(undefined)と、その確認は行われない。どんな型でも入る(this.#keyType && ... で、
//     指定のあるときだけ確認しているため。keyType と valueType は、別々に指定できる)。
//
//   使い方の例:
//     new TypedMap("string", "number")  // キーは文字列、値は数値だけ
//     new TypedMap("number")            // キーは数値だけ。値は何でもよい
//     new TypedMap()                    // 型の確認なし(普通の Map と同じように使える)
export class TypedMap {
  #keyType;
  #valueType;
  #map;

  constructor(keyType, valueType, entries) {
    // entries が渡されていたら、各 [k, v] の型を確認する。違うものがあれば、TypeError を投げる。
    // (内部の Map を作る前に確認するので、型の違う entries が、中に入ることはない)
    // 注意: ここでは keyType, valueType が指定されているかを調べずに比べている(書籍の例 9-6 と同じ)。
    //   だから、型を指定せずに entries だけ渡すと、typeof k !== undefined で、TypeError になる。
    //   (set では、指定のあるときだけ確認している。型を指定しないなら、entries は渡さない前提)
    if (entries) {
      for (const [k, v] of entries) {
        if (typeof k !== keyType || typeof v !== valueType) {
          throw new TypeError(`Wrong type for entry [${k}, ${v}]`);
        }
      }
    }
    // set で型を確認するときに使うので、覚えておく。
    this.#keyType = keyType;
    this.#valueType = valueType;
    // 内部の Map を作る。entries は、そのまま渡せる(entries が undefined なら、空の Map になる)。
    this.#map = new Map(entries);
  }

  set(key, value) {
    // 型が指定されていて(this.#keyType が真)、型が違えば、TypeError を投げる(key と value の 2 か所)。
    // 指定されていなければ(undefined)、確認しない。keyType と valueType は、別々に指定できる。
    if (this.#keyType && typeof key !== this.#keyType) {
      throw new TypeError(`${key} is not of type ${this.#keyType}`);
    }
    if (this.#valueType && typeof value !== this.#valueType) {
      throw new TypeError(`${value} is not of type ${this.#valueType}`);
    }
    // 型が正しければ、内部の Map に、追加を委譲する。
    this.#map.set(key, value);
    // 戻り値は、内部の Map ではなく、この TypedMap 自身(this)にする。
    //   継承版の set は、Map の set の戻り値(= Map 自身 = TypedMap 自身)を返していて、
    //   m.set(...).set(...) のように、続けて書けた(メソッドチェーン)。
    //   内部の Map を返してしまうと、2 つ目以降の .set(...) は、Map の set になり、型の確認をすり抜ける。
    return this;
  }

  // ---- 以下は、処理を完全に内部の Map に委譲するメソッド(テストは省略してよい) ----
  // どのメソッドも、「this.#map の同名のメソッドを呼んで、その結果を返す」だけ。
  // 継承版では、Map から自動で引き継いでいたが、コンポジションでは、自分で書いて委譲する必要がある。

  get(key) {
    return this.#map.get(key);
  }

  has(key) {
    return this.#map.has(key);
  }

  delete(key) {
    return this.#map.delete(key);
  }

  clear() {
    this.#map.clear();
  }

  get size() {
    // size は、メソッドではなく、プロパティ(ゲッター)なので、() は付けない。
    return this.#map.size;
  }

  keys() {
    return this.#map.keys();
  }

  values() {
    return this.#map.values();
  }

  entries() {
    return this.#map.entries();
  }

  forEach(callback) {
    // callback の 2 つ目の引数 thisArg などは、ここでは扱っていない。
    this.#map.forEach(callback);
  }

  [Symbol.iterator]() {
    // for-of や [...m] で使われる。内部の Map が返すイテレーター(順に取り出す仕組み)を、そのまま返す。
    return this.#map[Symbol.iterator]();
  }
}
