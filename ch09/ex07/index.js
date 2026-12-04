export class LinkedList {
  #head = null;
  #tail = null;

  constructor() {
    this.#head = null;
    this.#tail = null;
  }

  push(value) {
    const newNode = { value, next: null };
    if (!this.#head) {
      this.#head = newNode;
      this.#tail = newNode;
    } else {
      this.#tail.next = newNode;
      this.#tail = newNode;
    }
  }

  pushAll(...items) {
    items.forEach((item) => this.push(item));
  }

  toString() {
    let current = this.#head;
    const values = [];
    while (current) {
      values.push(current.value);
      current = current.next;
    }
    return "[" + values.join(", ") + "]";
  }
}

// ============================================================
// 【修正前のコード】継承版(テストが失敗する)
// ============================================================
//
// export class InstrumentedLinkedList extends LinkedList {
//   #pushCount = 0;
//
//   get pushCount() {
//     return this.#pushCount;
//   }
//
//   push(item) {
//     super.push(item);
//     this.#pushCount++;
//   }
//
//   pushAll(...items) {
//     super.pushAll(...items);
//     this.#pushCount += items.length;
//   }
// }
//
// 【失敗の原因】pushAll("A", "B") を呼ぶと pushCount が 2 ではなく 4 になる。
//
//   1. 子の pushAll が super.pushAll(...) を呼ぶ(親 LinkedList の pushAll が動く)
//   2. 親の pushAll の中身は items.forEach((item) => this.push(item))
//      この this は「子クラスのインスタンス」なので、
//      親の push ではなく、子が上書きした push(= pushCount++ する方)が呼ばれる
//      → 2要素ぶんで pushCount が 2 になる
//   3. super.pushAll から戻った後、子の pushAll がさらに += items.length(2)する
//      → 合計 4 (同じ要素が二重に数えられた)
//
// 親クラスの pushAll が「中で push を呼んでいる」という内部実装を、
// 子クラスが知らないと壊れる。継承は親の実装の詳細に依存してしまう。
//
// 【コンポジションで直る理由】
//   LinkedList を継承せず、中に1つ持って処理を任せる(委譲)。
//   this.#list.pushAll(...) の中の this は #list(LinkedList自身)なので、
//   呼ばれる push は LinkedList の素の push で、カウントはしない。
//   数えるのは InstrumentedLinkedList の #pushCount だけになり、二重カウントが起きない。

/**
 * 要素のpush回数を記録するLinkedList
 *
 * 継承(extends)ではなく合成(composition)で作る。
 * LinkedListを継承せず、中に LinkedList を1つ持って、仕事はそちらに任せる(委譲)。
 */
export class InstrumentedLinkedList {
  // 継承の代わりに、LinkedList を1つ「持つ」(has-a)。外からは見えない private フィールド。
  #list = new LinkedList();
  // push された回数。数えるのはこのクラスだけの仕事。
  #pushCount = 0;

  /**
   * 要素のpush操作が行われた回数
   */
  get pushCount() {
    return this.#pushCount;
  }

  push(item) {
    // 1) 実際の追加は #list に任せる(委譲)  2) 回数を 1 増やす
    this.#list.push(item);
    this.#pushCount++;
  }

  pushAll(...items) {
    // 1) #list.pushAll に任せる  2) 回数を items.length 増やす
    // #list.pushAll の中で呼ばれる this.push は LinkedList 自身の push(カウントしない)なので、
    // ここで items.length を足しても二重カウントにならない。
    // (継承版だと、親の pushAll が this.push = 子の push を呼んでしまい二重になった)
    this.#list.pushAll(...items);
    this.#pushCount += items.length;
  }

  toString() {
    // 継承をやめたので toString は引き継がれない。自分で用意して #list に任せる。
    // (これがないと String(list) は "[object Object]" になる)
    return this.#list.toString();
  }
}
