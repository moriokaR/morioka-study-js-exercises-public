// 以下の入れ子の関数とアロー関数のコード実行結果を予想してから実行し、結果を説明する。
// (予想と説明は index.md に書く。このファイルは、問題文のコードそのまま)
const obj = {
  om: function () {
    const nest = {
      nm: function () {
        // function なので、this は「呼ばれ方」で決まる。nest.nm() はドットの左が nest なので、this は nest。
        console.log(this === obj, this === nest); // => false true
      },
      arrow: () => {
        // アロー関数は自分の this を持たず、書かれた場所の外側(om)の this を使う。
        // om は obj.om() と呼ばれているので、om の this は obj。nest.arrow() と呼んでも nest にはならない。
        console.log(this === obj, this === nest); // => true false
      },
    };
    nest.nm();
    nest.arrow();
  },
};
obj.om();
