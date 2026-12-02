# 問題8.3

## 1. 末尾再帰が、なぜスタックオーバーフローを起こさずに最適化できるのか

### 前提: 関数呼び出しとスタック

関数を呼ぶと、その呼び出し 1 回ごとに、スタック上に「スタックフレーム」(引数、ローカル変数、呼び出し元へ戻る場所の記録)が積まれる。関数から戻ると、そのフレームは取り除かれる。再帰で自分自身を呼ぶと、戻る前にフレームがどんどん積まれていく。スタックの大きさには上限があるので、深く呼びすぎると、スタックオーバーフロー(JavaScript では `RangeError: Maximum call stack size exceeded`)になる。

### 末尾再帰とは

再帰呼び出しが、関数の処理の「最後」(末尾)にある形のこと。呼び出しの結果を、そのまま `return` するだけで、呼び出した後に、やることが何も残っていない。

```js
// 末尾再帰ではない: 再帰呼び出しのあとで、n を足す処理が残っている
function sum(n) {
  return n === 0 ? 0 : n + sum(n - 1);
}

// 末尾再帰: 再帰呼び出しの結果を、そのまま返すだけ(途中の合計は、引数 acc で持ち回る)
function sumTail(n, acc = 0) {
  return n === 0 ? acc : sumTail(n - 1, acc + n);
}
```

### なぜ最適化できるのか

末尾再帰では、呼び出し元の関数は、呼び出し先から戻ってきた値を、そのまま返すだけで、自分の引数やローカル変数を、もう使わない。つまり、**呼び出し元のスタックフレームは、呼び出した時点で、不要になっている。**

そこで、新しいフレームを積む代わりに、今のフレームを、次の呼び出しの引数で上書きして再利用し、関数の先頭に戻る(ジャンプする)ことができる。これは、`while` ループで、変数を更新しながら繰り返すのと、同じ動きになる。

```
通常の再帰 sum(3):                    末尾再帰の最適化 sumTail(3):
  sum(3)                                sumTail(3, 0)  ← 1 つのフレームを使い回す
    sum(2)       ← 戻ったら 3 を足す      → sumTail(2, 3)  (同じフレームの値を更新)
      sum(1)     ← 戻ったら 2 を足す      → sumTail(1, 5)
        sum(0)   ← フレームが 4 つ積まれる → sumTail(0, 6) → 6 を返す
```

通常の再帰は、戻ってから足し算をするので、フレームを残しておかなければならない(深さ n に比例してスタックを使う)。末尾再帰は、残しておく必要がないので、深さにかかわらず、スタックの使用量が一定になり、スタックオーバーフローが起きない。

なお、「末尾再帰の形に書き換える」ためには、「戻ってから足す」処理を、「呼ぶ前に引数で持ち回る」形(上の `acc`)に、変える必要がある。

## 2. JavaScript で末尾再帰最適化を実装している処理系

### 答え

**Safari(WebKit の JavaScript エンジン JavaScriptCore)** である。ECMAScript 2015(ES6)の仕様には、「末尾呼び出しの最適化(Proper Tail Calls)」が、strict mode で必ず行われるものとして含まれている。ところが、主要なブラウザのエンジンのうち、これを実装したのは、Safari の JavaScriptCore だけである(WebKit のブログに、実装の解説がある)。

Chrome / Node.js の V8 は、一時期、実験的な機能(フラグ付き)として試したが、標準では有効にならず、その後、取り除かれた。Firefox の SpiderMonkey は、実装していない。理由としては、最適化によってスタックのフレームが消えるので、デバッグ時の呼び出し履歴(スタックトレース)が分かりにくくなる、という懸念などが挙げられている。

### このリポジトリの Node.js で確かめた結果

Node.js(v22)で、末尾再帰の形で書いても、最適化されないことを、実際に確かめた。

```js
function sum(n) {
  return n === 0 ? 0 : n + sum(n - 1);
}
function sumTail(n, acc = 0) {
  return n === 0 ? acc : sumTail(n - 1, acc + n);
}
```

| 関数                    | 深さの限界(おおよそ) | 100000 を渡したとき                            |
| ----------------------- | -------------------- | ---------------------------------------------- |
| `sum`(通常の再帰)       | 約 9,600 段          | `RangeError: Maximum call stack size exceeded` |
| `sumTail`(末尾再帰の形) | 約 8,300 段          | `RangeError: Maximum call stack size exceeded` |

どちらもスタックオーバーフローになった(末尾再帰の形にしても、Node.js では、むしろ引数が 1 つ多い分、限界が少し小さくなる)。比べると、ループで書いた場合は、100000 でも問題なく `5000050000` が返る。

### 問題の URL のコード

問題の URL(TypeScript Playground)のコードを、URL から取り出した結果は、次の通り。

```ts
function factorial(n: number) {
  function iter(product: number, counter: number) {
    if (counter > n) {
      return product;
    }
    return iter(product * counter, counter + 1);
  }
  return iter(1, 1);
}

console.log(factorial(100000));
```

`iter` の `return iter(...)` が、末尾呼び出しになっている(呼び出しの結果を、そのまま返している)。これを Node.js で実行すると、`RangeError: Maximum call stack size exceeded` になった。末尾呼び出しの最適化をする Safari なら、エラーにならずに実行できるはずである。ただし、結果の値は、`factorial(170)` が約 `7.26e306` で、`factorial(171)` 以降は `Infinity` になるので、`factorial(100000)` の結果は、`Infinity` と表示されるはずである(浮動小数点数で表せる範囲を超えるため)。

### 実際の確認について

Safari で、問題の URL を実際に開いて確認する部分は、手元に Safari がある場合に、自分で実行する。

## 参考

- [ECMAScript 6 Proper Tail Calls in WebKit](https://webkit.org/blog/6240/ecmascript-6-proper-tail-calls-in-webkit/)
- [What happened to proper tail calls in JavaScript?](https://mgmarlow.pages.dev/words/2021-03-27-proper-tail-calls-js)
- [Tail call - Wikipedia](https://en.wikipedia.org/wiki/Tail_call)
