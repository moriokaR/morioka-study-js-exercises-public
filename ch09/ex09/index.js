// 問題9.9-2: 単一責任の原則(SRP)
//
// 単一責任の原則:「クラスを変更する理由が、1つだけになるようにする」
//
// コードは説明用のスケルトンで、実際のDBやメールは使わない。
// DBへの保存・メール送信は、本物の処理の代わりに console.log で表している。

// ============================================================
// ❌ 原則を満たさない例: 1つのクラスに、責任が3つ混ざっている
// ============================================================
//
// このクラスの責任は次の3つ。
//   ①ユーザー情報を持つ(name, email)
//   ②ユーザーをDBに保存する   ← DBの仕様が変わると、このクラスを変更する
//   ③ユーザーにメールを送る   ← メールの文面や送信方法が変わると、このクラスを変更する
// 変更する理由が3つあるので、SRP に反している。
//
// 困ること:
//   - どの変更でもこのクラスを触るので、片方の変更でもう片方を壊すおそれがある。
//   - save() のテストをしたいだけでも、メール送信のコードまで同じクラスに入っている。
//   - メール送信だけを別の場所で使い回したくても、DB保存と一体になっていて使いにくい。
export class UserBad {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }

  // ②DBへの保存
  save() {
    console.log(`${this.name} をDBに保存した`);
  }

  // ③メール送信
  sendWelcomeMail() {
    console.log(`${this.email} に歓迎メールを送った`);
  }
}

// ============================================================
// ✅ 原則を満たす例: 責任ごとにクラスを分ける
// ============================================================
//
//   User               ... ユーザー情報を持つだけ(①)
//   UserRepository     ... DBへの保存だけ(②)
//   WelcomeMailSender  ... メール送信だけ(③)
//
// 変更する理由ごとに、触るクラスが1つに決まる。
//   - DBの仕様変更     → UserRepository だけを変更する
//   - メールの文面変更 → WelcomeMailSender だけを変更する
//   - ユーザーの項目追加 → User だけを変更する
//
// 使い方の例:
//   const user = new User("森岡", "morioka@example.com");
//   new UserRepository().save(user);
//   new WelcomeMailSender().send(user);

// ①ユーザー情報
export class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }
}

// ②DBへの保存
export class UserRepository {
  save(user) {
    console.log(`${user.name} をDBに保存した`);
  }
}

// ③歓迎メールの送信
export class WelcomeMailSender {
  send(user) {
    console.log(`${user.email} に歓迎メールを送った`);
  }
}
