// 以下の関数 call を、arguments を使わないように書き直す。
// (MDN には「ES6 互換のコードを書く場合は、残余引数が推奨されます」とある)
//
// 元のコード:
//   const args = [];
//   function call() {
//     args.push(Array.from(arguments));
//   }
//
// arguments は、関数の中で使える「渡された引数の一覧」だが、本物の配列ではなく、
// 配列風オブジェクト(push や map などの配列のメソッドが使えない)。
// だから、元のコードは、Array.from(arguments) で、本物の配列に変換していた。
//
// 書き直し: 引数を残余引数(...params)で受け取る。
//   ...params は、渡された引数を、最初から「本物の配列」にまとめて受け取る
//   (call(1, 2, 3) なら params は [1, 2, 3])。だから Array.from は要らない。
//   また、引数の一覧が、関数の定義(括弧の中)に見えるので、読みやすい。
//   (アロー関数は arguments を持てないが、残余引数なら、アロー関数でも使える)
const args = [];
function call(...params) {
  // 受け取った配列 params を、そのまま args に入れる(args には、呼び出しごとの配列が溜まっていく)。
  args.push(params);
}

call(1, 2, 3);
call("A", "B");

// call(1, 2, 3) で渡した引数が、配列として args[0] に入っていることを確認
console.log(args[0]); // => [ 1, 2, 3 ]
// call("A", "B") で渡した引数が、配列として args[1] に入っていることを確認
console.log(args[1]); // => [ 'A', 'B' ]
