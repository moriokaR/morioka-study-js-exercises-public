// 可変長引数を受け取り、以下の仕様でオブジェクトを返却する関数 sequenceToObject(...values) を作成する。
//
// 1. 奇数番に string の値を受け取り、偶数番に任意の値を受け取り、
//    各奇数偶数のペアで {奇数番の値: 偶数番の値} の形式になるオブジェクトを返却する。
//    例えば sequenceToObject("a", 1, "b", 2) は {a: 1, b: 2} を返却する。
// 2. いずれかの奇数番の値が string でない場合、または値の個数の合計が偶数ではない場合は
//    例外を発生させる。
//
// また、作成した sequenceToObject に対して、スプレッド演算子で配列を与えられることを確認する。
// (確認は、index.test.js のテストで行う)
//
// 「奇数番」は 1 番目、3 番目、... で、配列の添字で言うと 0, 2, 4, ...(キーになる値)。
// 「偶数番」は 2 番目、4 番目、... で、添字は 1, 3, 5, ...(値になる値)。
export function sequenceToObject(...values) {
  // ...values(残余引数)は、渡された引数を全部、1 つの配列 values にまとめて受け取る。
  // 例: sequenceToObject("a", 1, "b", 2) なら、values は ["a", 1, "b", 2]。
  // 引数の個数が、呼ぶたびに違ってよいので、個数は values.length で調べる。
  //
  // 個数が奇数だと、最後のキーに対応する値がないので、例外を投げる。
  // 偶数のときの余りは 0 なので、「余りが 0 ではない」ときが、奇数。
  if (values.length % 2 !== 0) {
    throw new Error("引数の個数が偶数ではない");
  }

  const result = {};
  // 添字 i を 0, 2, 4, ... と 2 つずつ進めて、(キー, 値)のペアを取り出す。
  for (let i = 0; i < values.length; i += 2) {
    const key = values[i];
    const value = values[i + 1];
    // typeof は、値の型を「文字列」で返す(typeof "a" は "string")。
    // だから、比べる相手も、文字列の "string"。String(関数)と比べると、いつも「違う」になる。
    if (typeof key !== "string") {
      throw new Error("奇数番の値が string ではない");
    }
    // key は変数なので、result.key ではなく、ブラケット記法 result[key] で、
    // 「key の中身の文字列」をプロパティ名にする。
    // 同じキーが複数あるときは、あとの値で上書きされる。
    result[key] = value;
  }
  return result;
}
