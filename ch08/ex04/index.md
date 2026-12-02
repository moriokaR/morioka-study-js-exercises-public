# 問題8.4

## 予想

`nest.nm()` の出力:

```
false true
```

`nest.arrow()` の出力:

```
true false
```

## 実行結果

```
PS C:\Users\r23600343\source\repos\morioka-study-js-exercises-public> node ch08/ex04/index.js
false true
true false
```

予想と、実行結果は、一致した。

## 説明

`function` で書いた関数と、アロー関数で、`this` の決まり方が違うことが、結果の違いになっている。

- **`function` の `this`**: 呼び出されたときの「呼び方」で決まる。`何か.メソッド()` の形で呼ぶと、ドットの左側の「何か」が `this` になる。
- **アロー関数の `this`**: アロー関数は、自分自身の `this` を持たない。関数を書いた場所の、外側の `this` を、そのまま使う(関数が、どこから、どう呼ばれても変わらない)。

### `nest.nm()` → `false true`

`nm` は `function` で、`nest.nm()` と呼んでいる。ドットの左側は `nest` なので、`this` は `nest` になる。

- `this === obj` → `false`(`this` は `nest` であって、`obj` ではない)
- `this === nest` → `true`

### `nest.arrow()` → `true false`

`arrow` はアロー関数なので、自分の `this` を持たない。`arrow` が書かれている場所の、外側の `this` を使う。`arrow` は、`om` という `function` の中で書かれているので、外側の `this` は、`om` の `this` である。

`om` は、`obj.om()` と呼ばれている。ドットの左側は `obj` なので、`om` の `this` は `obj` になる。したがって、`arrow` の `this` も `obj` になる。

- `this === obj` → `true`
- `this === nest` → `false`(`nest.arrow()` と、`nest` のメソッドとして呼んでも、`this` は `nest` にならない)

### この問題のポイント

`nest.arrow()` のように、`nest.` を付けて呼んでも、`arrow` はアロー関数なので、ドットの左側は `this` に関係しない。アロー関数の `this` は、「どこに書かれているか」で決まり、`function` の `this` は、「どう呼ばれたか」で決まる。

### 補足(確認した結果)

- `nest.nm` を、変数に取り出して `f()` と呼ぶと、ドットの左側がなくなるので、`this` は `nest` にならない(strict mode では `undefined`)。実際に、`this === obj` も `this === nest` も `false` になった。呼び出し方で `this` が変わる、というのは、`function` だけの性質である。
- もし `om` も、アロー関数で書いていたら、外側(モジュールの最上位)の `this` は `undefined` なので、`om` の `this` は、`obj` にならない。アロー関数の `this` を、`obj` にしたいなら、`obj` のメソッドとして、`function` で書いた関数の中に、入れる必要がある。
