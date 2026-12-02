// 問題8.8: counterGroup。
// 書籍 8.6 の counter(count と reset を持つオブジェクトを返す関数)を、グループ化する。
// newCounter() で counter を作り、total / average / variance で、
// これまでに作った counter のカウントの合計・平均・分散を返す。
export function counterGroup() {
  // [解説] 設計の考え方
  // 書籍 8.6 の counter は、count と reset が 1 つの変数 n を共有していた。
  // ここでは、グループ(total など)からも各 counter の値を読めるようにしたいので、
  // 変数 n の代わりに、{ value: 0 } という「状態オブジェクト」を counter ごとに 1 つ作る。
  //
  // states は「状態オブジェクトの配列」。newCounter() を呼ぶたびに、新しい状態オブジェクトが 1 つ追加される。
  //
  //   例:
  //     const cg = counterGroup();
  //
  //     const c1 = cg.newCounter(); // states = [{ value: 0 }]
  //     const c2 = cg.newCounter(); // states = [{ value: 0 }, { value: 0 }]
  //     const c3 = cg.newCounter(); // states = [{ value: 0 }, { value: 0 }, { value: 0 }]
  //
  //     c1.count(); // c1 の value が 1 になる
  //     c1.count(); // 2
  //     c1.count(); // 3
  //     c2.count(); // c2 の value が 1 になる
  //     c2.count(); // 2
  //     c3.count(); // c3 の value が 1 になる
  //
  //     // この時点の states は、次の形になる
  //     // [{ value: 3 }, { value: 2 }, { value: 1 }]
  //
  // 配列の要素数(states.length)が counter の個数になる。
  // 配列には state という名前のプロパティはないので、states.state.value のようには書けない
  // (各要素は states[0].value のように番号で取り出すか、reduce / map で 1 つずつ取り出す)。
  //
  // counter 本体の count / reset と、states の中の状態オブジェクトは「同じオブジェクト」を見ている。
  // だから、c1.count() で state.value が増えると、states 経由でも増えた値が読める(total など)。
  // counterGroup() を呼ぶたびに states が新しく作られるので、グループ同士の状態は混ざらない。
  // これまでに作った counter の状態オブジェクトを入れる配列(counterGroup() ごとに新しく作られる)
  const states = [];

  return {
    newCounter() {
      // この counter 専用の状態オブジェクト(書籍 8.6 の変数 n の代わり)
      const state = { value: 0 };
      // グループ側(total など)からも読めるように、states にも入れておく
      states.push(state);
      return {
        count() {
          // 現在の値を返してから +1 する(0, 1, 2, ... の順になる)
          return state.value++;
        },
        reset() {
          // 値を 0 に戻す
          state.value = 0;
        },
      };
    },

    total() {
      // 全 counter の value を合計する。
      // reduce の初期値を 0 にしているので、counter が 0 個のときは 0 になる。
      return states.reduce((sum, state) => sum + state.value, 0);
    },

    average() {
      // counter が 1 つもないときは、平均が決まらないので TypeError にする。
      // 平均 = 合計 / 個数(個数は states.length)。
      if (states.length === 0) {
        throw new TypeError("0個");
      }
      return this.total() / states.length;
    },

    variance() {
      // counter が 2 個未満のときは、分散を求められないので TypeError にする。
      if (states.length < 2) {
        throw new TypeError("2個未満");
      }
      // 平均は、reduce の中で毎回計算しないように、先に 1 回だけ求めておく
      const ave = this.average();
      // 分散 = 「(各値 - 平均)の 2 乗」の合計 / 個数(個数 - 1 ではなく、個数で割る)。
      // 例: 3 と 2 なら、平均 2.5、((3 - 2.5)^2 + (2 - 2.5)^2) / 2 = 0.25
      return (
        states.reduce((sum, state) => sum + (state.value - ave) ** 2, 0) /
        states.length
      );
    },
  };
}
