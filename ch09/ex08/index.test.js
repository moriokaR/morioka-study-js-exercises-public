import { describe, it, expect } from "vitest";
import {
  Action,
  State,
  cancelAlarm,
  elapseSnoozeTime,
  reachedToAlarmTime,
  setAlarm,
  snooze,
} from "./index.js";

// ■ このテストの方針: 「全状態 × 全イベント」を表にして、1行ずつ検査する
//
//   状態は4つ(NORMAL / ALARM_SET / ALARM_SOUNDING / SNOOZING)、
//   イベントは5つ(setAlarm / cancelAlarm / reachedToAlarmTime / snooze / elapseSnoozeTime)。
//   4 × 5 = 20通りの組み合わせを、すべて検査する。
//
//   関数型版は「状態を引数で直接渡せる」ので、クラス版のように
//   「その状態になるまでイベントを順番に呼ぶ」準備(setAlarm → reachedToAlarmTime ...)が要らない。
//   各行は「この状態でこのイベントが来たら、次の状態とアクションはこれ」と1行で書ける。
//
// ■ 表の各行の読み方
//
//   [テスト名, 今の状態, イベント関数, 期待する次の状態, 期待するアクション]
//
//   例: ["ALARM_SOUNDING × snooze", State.ALARM_SOUNDING, snooze, State.SNOOZING, Action.STOP_ALARM]
//       → 鳴動中に snooze が来ると、スヌーズ中になり、音を止める
//
// ■ 20行の内訳
//
//   - 状態が動く行: 7行。状態遷移図の矢印(遷移)の数と同じ。
//     (通常→セット中 / セット中→通常 / セット中→鳴動中 / 鳴動中→通常 / 鳴動中→スヌーズ中 /
//      スヌーズ中→通常 / スヌーズ中→鳴動中)
//     → 図の矢印がすべて実装されているかの確認になる。
//   - 状態が動かない行: 13行。図にない組み合わせ(例: 通常で snooze)は
//     「今の状態のまま、アクションは NONE」になる。
//     → 図にない遷移が「何も起きない」ことの確認(間違って状態が動かないこと)になる。
//
// ■ 書き方の補足
//
//   - it.each(表)(テスト名, 関数) は、表の1行ごとに1つのテストを作る。
//     テスト名の %s は、各行の先頭(テスト名の文字列)に置き換わる。
//   - 行の先頭は使わない引数(_name)。名前の先頭の _ は「使わない」の印(ESLint 対策)。
//   - 結果は { state, action } というオブジェクトなので toEqual で比較する。
//     (中身の Symbol は同じ Symbol どうしでないと等しくならない = 取り違えも検出できる)
describe("AlarmClock (関数型)", () => {
  it.each([
    // --- 通常: setAlarm だけ状態が動く。他の4つは「今の状態のまま・NONE」 ---
    ["NORMAL × setAlarm", State.NORMAL, setAlarm, State.ALARM_SET, Action.NONE],
    [
      "NORMAL × cancelAlarm",
      State.NORMAL,
      cancelAlarm,
      State.NORMAL,
      Action.NONE,
    ],
    [
      "NORMAL × reachedToAlarmTime",
      State.NORMAL,
      reachedToAlarmTime,
      State.NORMAL,
      Action.NONE,
    ],
    ["NORMAL × snooze", State.NORMAL, snooze, State.NORMAL, Action.NONE],
    [
      "NORMAL × elapseSnoozeTime",
      State.NORMAL,
      elapseSnoozeTime,
      State.NORMAL,
      Action.NONE,
    ],
    // --- アラームセット中: cancelAlarm → 通常 / reachedToAlarmTime → 鳴動中 が動く。他の3つは動かない ---
    [
      "ALARM_SET × setAlarm",
      State.ALARM_SET,
      setAlarm,
      State.ALARM_SET,
      Action.NONE,
    ],
    [
      "ALARM_SET × cancelAlarm",
      State.ALARM_SET,
      cancelAlarm,
      State.NORMAL,
      Action.NONE,
    ],
    [
      "ALARM_SET × reachedToAlarmTime",
      State.ALARM_SET,
      reachedToAlarmTime,
      State.ALARM_SOUNDING,
      Action.SOUND_ALARM,
    ],
    [
      "ALARM_SET × snooze",
      State.ALARM_SET,
      snooze,
      State.ALARM_SET,
      Action.NONE,
    ],
    [
      "ALARM_SET × elapseSnoozeTime",
      State.ALARM_SET,
      elapseSnoozeTime,
      State.ALARM_SET,
      Action.NONE,
    ],
    // --- アラーム鳴動中: cancelAlarm → 通常 / snooze → スヌーズ中 が動く。他の3つは動かない ---
    [
      "ALARM_SOUNDING × setAlarm",
      State.ALARM_SOUNDING,
      setAlarm,
      State.ALARM_SOUNDING,
      Action.NONE,
    ],
    [
      "ALARM_SOUNDING × cancelAlarm",
      State.ALARM_SOUNDING,
      cancelAlarm,
      State.NORMAL,
      Action.STOP_ALARM,
    ],
    [
      "ALARM_SOUNDING × reachedToAlarmTime",
      State.ALARM_SOUNDING,
      reachedToAlarmTime,
      State.ALARM_SOUNDING,
      Action.NONE,
    ],
    [
      "ALARM_SOUNDING × snooze",
      State.ALARM_SOUNDING,
      snooze,
      State.SNOOZING,
      Action.STOP_ALARM,
    ],
    [
      "ALARM_SOUNDING × elapseSnoozeTime",
      State.ALARM_SOUNDING,
      elapseSnoozeTime,
      State.ALARM_SOUNDING,
      Action.NONE,
    ],
    // --- スヌーズ中: cancelAlarm → 通常 / elapseSnoozeTime → 鳴動中 が動く。他の3つは動かない ---
    [
      "SNOOZING × setAlarm",
      State.SNOOZING,
      setAlarm,
      State.SNOOZING,
      Action.NONE,
    ],
    [
      "SNOOZING × cancelAlarm",
      State.SNOOZING,
      cancelAlarm,
      State.NORMAL,
      Action.NONE,
    ],
    [
      "SNOOZING × reachedToAlarmTime",
      State.SNOOZING,
      reachedToAlarmTime,
      State.SNOOZING,
      Action.NONE,
    ],
    ["SNOOZING × snooze", State.SNOOZING, snooze, State.SNOOZING, Action.NONE],
    [
      "SNOOZING × elapseSnoozeTime",
      State.SNOOZING,
      elapseSnoozeTime,
      State.ALARM_SOUNDING,
      Action.SOUND_ALARM,
    ],
  ])("%s", (_name, state, event, expectedState, expectedAction) => {
    expect(event(state)).toEqual({
      state: expectedState,
      action: expectedAction,
    });
  });
});
