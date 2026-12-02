// 問題8.14: 高階関数(関数を受け取る、または関数を返す関数)any と catching。
// どちらも「関数を受け取って、新しい関数を作って返す」。作業は 2 回に分かれる。
//   1 回目(any(...) / catching(...)): 材料の関数を渡して、新しい関数を作る
//   2 回目(作られた関数を呼ぶ): 作られた関数を、実際に使う

// 1. any: 残余パラメータとして任意の数の関数を受け取り、
//    いずれかの関数が true を返せば true を返す、新たな関数を返す。
//   例: const isNonZero = any((n) => n > 0, (n) => n < 0);
//       isNonZero(42) // => true, isNonZero(0) // => false
export function any(...fns) {
  // 1 回目の呼び出しの引数(条件の関数)は、...fns で配列として受け取る。
  // 返す新しい関数は、2 回目の呼び出しの引数(調べたい値)を、...args で配列として受け取る。
  // 新しい関数は、any の呼び出しが終わったあとも、fns を使える(クロージャ)。
  //
  // some は、配列の要素のうち 1 つでも条件(コールバックが true)を満たせば true を返す。
  // 1 つ true が見つかった時点で、残りは調べない。空の配列(関数を 1 つも渡さない)なら false になる。
  // fn(...args) は、配列 args を展開して、fn に引数として渡す(スプレッド構文)。
  return (...args) => fns.some((fn) => fn(...args));
}

// 2. catching: 引数として 2 つの関数を受け取り、
//    1 つ目の関数で発生した例外を 2 つ目の関数の引数として処理し、結果を返す、新たな関数を返す。
//   例: const safeJsonParse = catching(JSON.parse, (e) => ({ error: e.toString() }));
//       safeJsonParse('{"a": 1}') // => { a: 1 }
//       safeJsonParse("{Invalid Json}") // => { error: "SyntaxError: ..." }
export function catching(fn, handler) {
  // 返す新しい関数が呼ばれたときの引数は、...args で受け取り、fn にそのまま渡す。
  return (...args) => {
    try {
      // 例外が起きなければ、fn の結果をそのまま返す。
      return fn(...args);
    } catch (e) {
      // 例外が起きたら、その例外 e を handler に渡して、handler の結果を返す。
      return handler(e);
    }
  };
}
