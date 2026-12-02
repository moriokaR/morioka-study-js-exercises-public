// 問題8.9: withResource。
// resource と、resource を使う処理 fn を受け取り、fn を実行したあと、必ず resource.close() を呼ぶ。
// 使う側が close() を書き忘れても、リソースがリーク(解放されずに残ること)しないようにする。
//
// 使い方:
//   withResource(new Resource(), (res) => {
//     res.doA();
//     res.doB();
//   }); // fn の実行が終わったら、res.close() が自動で呼ばれる
//
// withResource の中では、doA や doB のような「使う側の処理」は書かない。
// 使う側が渡してきた関数 fn を、resource を引数にして呼ぶだけにする。
// (だから、どんな resource でも、どんな処理でも使える)
export function withResource(resource, fn) {
  // finally の中は、try の中で例外が起きても起きなくても、必ず実行される。
  // だから、fn の途中で例外が起きても、close は呼ばれる(例外は、そのまま呼び出し元に伝わる)。
  // try を使わずに fn(resource); resource.close(); と書くと、
  // fn が例外を投げたときに close が実行されず、リークしてしまう。
  try {
    fn(resource);
  } finally {
    resource.close();
  }
}
