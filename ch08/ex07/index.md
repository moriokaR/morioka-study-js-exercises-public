# 問題8.7

https://www.ricoh.co.jp を開き、ロードされている js ファイル中で、名前空間としての即時実行関数式(IIFE)を使っているものを探した。

## 見つけた js ファイル

- https://www.ricoh.co.jp/-/Media/ScAssets/System/Lib/fancybox-control.js
- https://www.ricoh.co.jp/-/Media/ScAssets/System/Lib/jquery.uniform.js
- https://www.ricoh.co.jp/-/Media/ScAssets/System/Lib/jquery.responsiveTabs.js
- https://www.ricoh.co.jp/-/Media/ScAssets/System/Lib/jquery.tile.js
- https://www.ricoh.co.jp/-/Media/ScAssets/System/Lib/jquery.bxslider.min.js
- https://www.ricoh.co.jp/-/Media/Ricoh/Common/cmn_v2/js/globalnavi.js
- https://www.ricoh.co.jp/-/Media/ScAssets/System/JS/common.js

## 根拠(ファイルの先頭と末尾)

| ファイル                 | 先頭                                                        | 末尾                  |
| ------------------------ | ----------------------------------------------------------- | --------------------- |
| fancybox-control.js      | `(function($){ $(function() { ...`                          | `})(jQuery);`         |
| jquery.uniform.js        | `(function ($, undef) { "use strict"; ...`                  | `}(jQuery));`         |
| jquery.responsiveTabs.js | `(function ( $, window, undefined ) { var defaults = { ...` | `}(jQuery, window));` |
| jquery.tile.js           | (関数全体が括弧で囲まれている)                              | `})(jQuery);`         |
| jquery.bxslider.min.js   | `(function(t){var e={},s={mode:"horizontal",...`            | (末尾は未確認)        |
| globalnavi.js            | (同上)                                                      | `})(jQuery);`         |
| common.js                | (同上)                                                      | `})(jQuery);`         |

どれも、ファイル全体が `(function(...) { ... })(jQuery);` という 1 つの無名関数で包まれ、その場で呼び出されている。

## 名前空間として使われているとは

JavaScript のグローバルスコープは、読み込んだすべてのファイルで共有される。そのため、ファイルの最上位に `var defaults = ...` のような変数を書くと、別のファイルの同名変数とぶつかる(名前の衝突)。

IIFE で全体を包むと、中の変数や関数は関数スコープに閉じ込められ、外からは見えなくなる。

```js
(function ($, window, undefined) {
  var defaults = { active: null }; // このスコープの中だけで有効(外とは衝突しない)

  $.fn.responsiveTabs = function () {
    // 外へ公開したいものだけ、jQuery のオブジェクトに付ける
  };
})(jQuery, window);
```

- 内部の変数は IIFE の中に隠れる(名前の衝突を避けられる)
- 公開したいものだけを、引数で受け取った `jQuery`(`$`)に付ける(`$.fn.xxx = ...`)
- `jQuery` を引数 `$` として受け取るので、他のライブラリが `$` を使っていても、この中の `$` は jQuery を指す

このように、グローバルをほとんど汚さずに機能を提供するために、各ライブラリが IIFE を使っている。

## 調べ方

Chrome のデベロッパーツールの「ソース」タブと同じ、ページがロードした js ファイルの一覧を、ページ内のスクリプト情報から取得した。各ファイルの内容を読み、先頭と末尾が上記の形になっているものを選んだ。
