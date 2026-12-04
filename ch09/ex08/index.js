// 目覚まし時計の状態
export const State = Object.freeze({
  NORMAL: Symbol("normal"), // 通常
  ALARM_SET: Symbol("alarmSet"), // アラームセット中
  ALARM_SOUNDING: Symbol("alarmSounding"), // アラーム鳴動中
  SNOOZING: Symbol("snoozing"), // スヌーズ中
});

// イベント時に発生するアクション
export const Action = Object.freeze({
  NONE: Symbol("none"), // 何もしない
  SOUND_ALARM: Symbol("soundAlarm"), // アラームを鳴らす
  STOP_ALARM: Symbol("stopAlarm"), // アラームを止める
});

// ============================================================
// 【修正前のコード】クラス版(状態が #state に隠れていて、テストしづらい)
// ============================================================
//
// // 目覚まし時計クラス
// export class AlarmClock {
//   #state; // private な属性
//
//   constructor() {
//     this.#state = State.NORMAL;
//   }
//
//   // アラーム設定イベント
//   setAlarm() {
//     switch (this.#state) {
//       case State.NORMAL:
//         this.#state = State.ALARM_SET;
//         return Action.NONE;
//       default:
//         return Action.NONE;
//     }
//   }
//
//   // アラーム解除イベント
//   cancelAlarm() {
//     switch (this.#state) {
//       case State.ALARM_SET:
//         this.#state = State.NORMAL;
//         return Action.NONE;
//       case State.ALARM_SOUNDING:
//         this.#state = State.NORMAL;
//         return Action.STOP_ALARM;
//       case State.SNOOZING:
//         this.#state = State.NORMAL;
//         return Action.NONE;
//       default:
//         return Action.NONE;
//     }
//   }
//
//   // アラーム設定時刻到達イベント
//   reachedToAlarmTime() {
//     switch (this.#state) {
//       case State.ALARM_SET:
//         this.#state = State.ALARM_SOUNDING;
//         return Action.SOUND_ALARM;
//       default:
//         return Action.NONE;
//     }
//   }
//
//   // スヌーズイベント
//   snooze() {
//     switch (this.#state) {
//       case State.ALARM_SOUNDING:
//         this.#state = State.SNOOZING;
//         return Action.STOP_ALARM;
//       default:
//         return Action.NONE;
//     }
//   }
//
//   // スヌーズ設定時間経過イベント
//   elapseSnoozeTime() {
//     switch (this.#state) {
//       case State.SNOOZING:
//         this.#state = State.ALARM_SOUNDING;
//         return Action.SOUND_ALARM;
//       default:
//         return Action.NONE;
//     }
//   }
// }
//
// 【問題点】状態が #state(private)に隠れているので、
//   「アラームセット中」からのテストをしたいだけでも、毎回
//   通常 → setAlarm() → reachedToAlarmTime() と操作して、その状態まで連れて行く必要がある。

// ============================================================
// 【修正後のコード】関数型版
// ============================================================
//
// ■ 方針: 各イベントを「状態を受け取って、結果を返すだけの関数」にする
//
//     イベント関数(今の状態) → { state: 次の状態, action: 発生するアクション }
//
//   クラス版との違い:
//
//     クラス版 (AlarmClock)              | 関数型版 (この下の関数)
//     -----------------------------------+------------------------------------------
//     状態は #state に隠れて持つ         | 状態は持たない。引数で受け取る
//     イベントで #state を書き換える     | 次の状態を「返り値」で返す(何も書き換えない)
//     返り値は action だけ               | 返り値は { 次の状態, action } のペア
//     好きな状態にするには操作で連れて行く | 好きな状態をそのまま引数に渡せる
//
//   こういう「同じ引数なら必ず同じ結果を返し、外の何も変更しない」関数を
//   純粋関数(pure function)と呼ぶ。テストがとても書きやすい。
//
// ■ なぜテストしやすいのか
//
//   クラス版で ALARM_SET 状態の cancelAlarm をテストするには、
//     new AlarmClock() → setAlarm() → reachedToAlarmTime()...
//   と操作してその状態まで連れて行く必要があった(#state は外から設定できない)。
//   関数型版なら cancelAlarm(State.ALARM_SET) と書くだけでよい。
//   → 4状態 × 5イベント = 20通りを、表にして1行ずつ検査できる(index.test.js)。
//
// ■ 使い方(状態は「呼ぶ側」が持つ)
//
//     let state = State.NORMAL;
//     let result = setAlarm(state);        // { state: ALARM_SET, action: NONE }
//     state = result.state;                // 次の状態を自分で受け取って持ち回す
//     // result.action を見て、鳴らす/止める/何もしない を実行する
//
// ■ switch の書き方(どの関数も同じ形)
//
//   - case に「状態が変わる組み合わせ」だけを書く。
//   - default(それ以外の状態でこのイベントが来た)は
//     「今の状態のまま、アクションは NONE」(クラス版の default と同じ)。
//
// ■ action の決め方(「アラームの音がどうなるか」)
//
//   鳴っている状態は「アラーム鳴動中」だけ(通常・アラームセット中・スヌーズ中は鳴っていない)。
//     鳴動中に入る   → 音が鳴り始める → Action.SOUND_ALARM
//     鳴動中から出る → 音が鳴り止む   → Action.STOP_ALARM
//     それ以外       → 音は変わらない → Action.NONE
//
// ■ 補足: State パターンとの比較
//
//   もう1つの方法(状態ごとにクラスを作る State パターン)も同じ目的を果たせるが、
//   クラスが4つ+遷移先のインスタンス生成が必要になり、量が増える。
//   今回のように状態とイベントが少ない場合は、関数+switch のほうが短く読みやすい。
//
// ■ 補足: State / Action が Symbol + Object.freeze な理由
//
//   Symbol("normal") は他のどの値とも等しくならない一意の値なので、
//   文字列と違ってタイプミスや別の値との取り違えが起きにくい(=== で比較できる)。
//   Object.freeze は後から値を書き換えられないようにする。

// アラーム設定イベント
export function setAlarm(state) {
  switch (state) {
    case State.NORMAL:
      // 通常 → アラームセット中 (どちらも鳴っていない → 音は変わらない)
      return { state: State.ALARM_SET, action: Action.NONE };
    default:
      return { state, action: Action.NONE };
  }
}

// アラーム解除イベント
export function cancelAlarm(state) {
  switch (state) {
    case State.ALARM_SET:
      // アラームセット中 → 通常 (どちらも鳴っていない → 音は変わらない)
      return { state: State.NORMAL, action: Action.NONE };
    case State.ALARM_SOUNDING:
      // アラーム鳴動中 → 通常 (鳴動中から出る → 鳴っていた音を止める)
      return { state: State.NORMAL, action: Action.STOP_ALARM };
    case State.SNOOZING:
      // スヌーズ中 → 通常 (どちらも鳴っていない → 音は変わらない)
      return { state: State.NORMAL, action: Action.NONE };
    default:
      return { state, action: Action.NONE };
  }
}

// アラーム設定時刻到達イベント
export function reachedToAlarmTime(state) {
  switch (state) {
    case State.ALARM_SET:
      // アラームセット中 → アラーム鳴動中 (鳴動中に入る → 音を鳴らす)
      return { state: State.ALARM_SOUNDING, action: Action.SOUND_ALARM };
    default:
      return { state, action: Action.NONE };
  }
}

// スヌーズイベント
export function snooze(state) {
  switch (state) {
    case State.ALARM_SOUNDING:
      // アラーム鳴動中 → スヌーズ中 (鳴動中から出る → 鳴っていた音を止める)
      return { state: State.SNOOZING, action: Action.STOP_ALARM };
    default:
      return { state, action: Action.NONE };
  }
}

// スヌーズ設定時間経過イベント
export function elapseSnoozeTime(state) {
  switch (state) {
    case State.SNOOZING:
      // スヌーズ中 → アラーム鳴動中 (鳴動中に入る → 音をまた鳴らす)
      return { state: State.ALARM_SOUNDING, action: Action.SOUND_ALARM };
    default:
      return { state, action: Action.NONE };
  }
}
