# 問題8.11

組み込み関数と自作関数の `toString()` の出力内容を確認しなさい。

## 実行結果

```js
// 自作関数
function add(a, b) {
  // 2 つの数を足す
  return a + b;
}

console.log(add.toString());
console.log(Math.max.toString());
```

```
PS C:\Users\r23600343\source\repos\morioka-study-js-exercises-public> node ch08/ex11/index.js
function add(a, b) {
  // 2 つの数を足す
  return a + b;
}
function max() { [native code] }
```

## 説明

- 自作関数の `toString()` は、関数を書いたときの**ソースコードの文字列**を、そのまま返す。コメントや空白、改行も、書いたままの形で出る(上の結果の `// 2 つの数を足す` も出ている)。
- 組み込み関数(`Math.max` など)の `toString()` は、ソースコードを返さず、`function max() { [native code] }` という形の文字列を返す。`[native code]` は、「この関数の中身は、JavaScript で書かれたものではなく、実行環境(Node.js など)の内部(C++ などのネイティブコード)で実装されている」という意味。中身を見ることはできない。

### 補足(Node.js v22 で確認)

自作関数でも、`bind` で作った関数は、元のソースコードではなく `[native code]` と出る。アロー関数やクラスは、書いたソースコードがそのまま出る。

```js
console.log(((x) => x * 2).toString()); // => (x) => x * 2
console.log(
  class A {
    m() {}
  }.toString(),
); // => class A { m() {} }
console.log(add.bind(null).toString()); // => function () { [native code] }
console.log(console.log.toString()); // => function () { [native code] }
```

### 参考

- ECMAScript 仕様では、ユーザーが書いた関数の `toString()` は、ソースコードのテキストをそのまま返す(ES2019 以降、コメントや空白も含めて、ソースの通りに返すと決められた)。
- 組み込み関数など、ソースコードがない関数は、`function 名前() { [native code] }` のような形式の文字列を返す(正確な書式は処理系によって少し違うことがある)。
