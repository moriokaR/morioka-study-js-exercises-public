// 問題8.10: addMyCall。
// 関数 f に、call と同じ動きをするプロパティ myCall を追加する(call や apply は使わない)。
//
// call は「this を指定して、その場で関数を実行する」メソッド。
//   f.call(thisArg, a, b) // this を thisArg にして、f(a, b) を実行
// bind は「this と引数を固定した、新しい関数を返す」メソッド(実行はされない)。
//   const bound = f.bind(thisArg, a, b); // まだ実行されない
//   bound(); // 呼んだときに、this が thisArg、引数が a, b で f が実行される
// だから、bind で固定した関数を作って、すぐ呼べば、call と同じ結果になる。
export function addMyCall(f) {
  // f.myCall(thisArg, ...args) は、f.call(thisArg, ...args) と同じ結果になる。
  // ...args は残余パラメータで、thisArg 以降の引数を、配列にまとめて受け取る。
  // (引数の個数が決まっていなくても、いくつでも受け取れる)
  f.myCall = (thisArg, ...args) => {
    // bind を使う相手は f(thisArg ではない)。thisArg は「this にしたい値」。
    // ...args は、bind の引数に展開して渡す(スプレッド構文)。
    const bound = f.bind(thisArg, ...args);
    // bind で作った関数は、呼ばないと f が実行されない。呼んだ結果を返す。
    return bound();
  };
}
