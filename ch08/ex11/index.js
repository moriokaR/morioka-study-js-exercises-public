// 問題8.11: 組み込み関数と自作関数の toString() の出力内容を確認する。
// 結果と説明は index.md に書いた。

// 自作関数
function add(a, b) {
  // 2 つの数を足す
  return a + b;
}

// 関数そのものに .toString() を呼ぶ(add(1, 2).toString() のように呼び出すと、戻り値の toString になってしまう)

// 自作関数: 書いたソースコードが、コメントも含めて、そのまま文字列で出る
console.log(add.toString());
// => function add(a, b) {
// =>   // 2 つの数を足す
// =>   return a + b;
// => }

// 組み込み関数(Math.max): ソースコードは出ず、「[native code]」と出る
console.log(Math.max.toString());
// => function max() { [native code] }
