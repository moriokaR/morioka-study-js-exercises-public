// 問題8.12: f。
// f("$1 + $2") のように、関数の本体を文字列で受け取り、
// $1, $2, ... ($10 まで)を引数として使える関数を返す。
//   例: f("$1 + $2") は (a, b) => a + b と同じ動きの関数になる。
//       arr.reduce(f("$1 + $2"), 0) や arr.sort(f("$1 - $2")) のように書ける。
//
// Function コンストラクタは、new Function(引数名1, 引数名2, ..., 本体の文字列) の形で、
// 文字列から関数を作れる。
//   例: new Function("a", "b", "return a + b") は (a, b) => a + b と同じ動きの関数になる。
export function f(body) {
  // 引数名は "$1" ～ "$10" の 10 個(使わない引数があっても、問題なく動く)
  const params = ["$1", "$2", "$3", "$4", "$5", "$6", "$7", "$8", "$9", "$10"];

  // 本体の文字列は、2 種類ある。
  //   (a) 式のとき: f("$1 + 1") や f("42")。
  //       関数の本体にするには、先頭に "return " が必要(なければ、値を返さない関数になる)。
  //   (b) 中括弧で囲んだ複数行のとき: f("{ const result = $1 + $2;\n return result; }")。
  //       これに "return " を付けると、"return { const ... }" になり、文法エラー(SyntaxError)になる。
  //
  // SyntaxError は、new Function を呼んだ時点(関数を作るとき)に投げられる。
  // そこで、まず (a) として "return " を付けて試し、SyntaxError になったら、(b) として本体をそのまま渡す。
  try {
    // ...params で、配列の要素を引数名として 1 つずつ展開して渡す(スプレッド構文)。
    // `return ${body}` は、テンプレートリテラルで、"return " と body の中身をつなげた文字列を作る。
    return new Function(...params, `return ${body}`);
  } catch {
    return new Function(...params, body);
  }
}
