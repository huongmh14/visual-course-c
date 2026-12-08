/**
 * Interactive Practice & Knowledge Assessment Decks for:
 * - c-nhung/01-git-github-debug (GCC, GDB & Git)
 * - c-nhung/02-variables-data-types (<stdint.h>, Overflow & Fixed-point)
 *
 * Each item has type: "mcq" | "short" | "code"
 * All user-facing strings are bilingual [vi, en] tuples.
 */

function normText(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function normCode(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*([()[\]{},;=<>!+\-*/%&|^:])\s*/g, "$1");
}

function matchCandidate(input, acceptedList, mode = "text") {
  const raw = String(input ?? "").trim();
  if (!raw) return false;
  const normalized = mode === "code" ? normCode(raw) : normText(raw).toLowerCase();

  return acceptedList.some((acc) => {
    if (acc instanceof RegExp) {
      return acc.test(mode === "code" ? normCode(raw) : normText(raw));
    }
    const target = mode === "code" ? normCode(acc) : normText(acc).toLowerCase();
    return normalized === target;
  });
}

export function evaluatePracticeItem(item, answer) {
  if (!item || answer === undefined || answer === null) {
    return { attempted: false, correct: false, earnedPoints: 0 };
  }

  if (item.type === "mcq") {
    if (!Number.isInteger(answer)) {
      return { attempted: false, correct: false, earnedPoints: 0 };
    }
    const correct = answer === item.correctIndex;
    return { attempted: true, correct, earnedPoints: correct ? item.points : 0 };
  }

  if (item.type === "short") {
    const text = typeof answer === "object" ? answer.value : answer;
    const submitted = typeof answer === "object" ? Boolean(answer.submitted) : Boolean(String(text || "").trim());
    if (!submitted || !String(text || "").trim()) {
      return { attempted: false, correct: false, earnedPoints: 0 };
    }
    const correct = matchCandidate(text, item.accept, item.matchMode || "text");
    return { attempted: true, correct, earnedPoints: correct ? item.points : 0 };
  }

  if (item.type === "code") {
    const values = Array.isArray(answer?.values) ? answer.values : [];
    const submitted = Boolean(answer?.submitted);
    if (!submitted) {
      return { attempted: false, correct: false, earnedPoints: 0, blankResults: [] };
    }
    const blankResults = item.blanks.map((blank, idx) =>
      matchCandidate(values[idx] || "", blank.accept, blank.matchMode || "code")
    );
    const passedCount = blankResults.filter(Boolean).length;
    const allCorrect = passedCount === item.blanks.length;
    const earnedPoints = Math.round((item.points * passedCount) / item.blanks.length);
    return {
      attempted: true,
      correct: allCorrect,
      earnedPoints,
      blankResults,
      passedCount,
      totalBlanks: item.blanks.length
    };
  }

  return { attempted: false, correct: false, earnedPoints: 0 };
}

export function computeDeckScore(deck, answersMap = {}) {
  let earned = 0;
  let total = 0;
  let attempted = 0;
  let correctCount = 0;
  const weakItems = [];

  for (const item of deck.items) {
    total += item.points;
    const key = `${deck.id}:${item.id}`;
    const res = evaluatePracticeItem(item, answersMap[key]);
    if (res.attempted) {
      attempted += 1;
      earned += res.earnedPoints;
      if (res.correct) {
        correctCount += 1;
      } else {
        weakItems.push(item);
      }
    }
  }

  const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
  let tier = "pending";
  if (attempted > 0) {
    if (pct >= 90) tier = "master";
    else if (pct >= 75) tier = "solid";
    else tier = "review";
  }

  return {
    earned,
    total,
    pct,
    attempted,
    itemCount: deck.items.length,
    correctCount,
    tier,
    weakItems
  };
}

export function getUnitItems(deck, unit) {
  if (!deck || !unit) return [];
  const byId = new Map(deck.items.map((item) => [item.id, item]));
  return unit.itemIds.map((id) => byId.get(id)).filter(Boolean);
}

export function computeUnitScore(deck, unit, answersMap = {}) {
  const items = getUnitItems(deck, unit);
  return computeDeckScore({ id: deck.id, items }, answersMap);
}

export const PRACTICE_DECKS = [
  {
    id: "day01-toolchain-gdb-git",
    lessonId: "c-toolchain-gdb-git",
    folder: "c-nhung/01-git-github-debug",
    badge: ["Bài 01", "Lesson 01"],
    title: [
      "GCC, GDB & Git thực chiến",
      "GCC, GDB & Git in Practice"
    ],
    subtitle: [
      "Trắc nghiệm tình huống, gõ lệnh CLI/GDB/Git và sửa lỗi biên dịch kinh điển từ bộ 01-git-github-debug.",
      "Scenario MCQs, CLI/GDB/Git short answers, and classic compiler/debug fixes from 01-git-github-debug."
    ],
    units: [
      {
        id: "u01-1-gcc",
        code: "01.1",
        title: ["4 giai đoạn GCC & Cờ cảnh báo", "4 GCC Stages & Warning Flags"],
        goal: [
          "Phân biệt -E / -S / -c / linker, đọc đúng lỗi file:line:col và làm chủ -std=c17 -Wpedantic -Werror.",
          "Distinguish -E / -S / -c / linker, read file:line:col diagnostics, and master -std=c17 -Wpedantic -Werror."
        ],
        itemIds: ["d1-mcq-stages", "d1-short-gcc-c", "d1-mcq-pedantic", "d1-mcq-linecol"],
        chain: {
          prev: null,
          next: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-2-gdb",
            label: ["01.2 Debug thực chiến với GDB", "01.2 Practical GDB Debugging"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "c-toolchain-gdb-git",
            stepIndex: 0,
            badge: ["Bài 01 · Bước 1–2", "Lesson 01 · Steps 1–2"],
            title: ["4 bước GCC & Bật cảnh báo chặt", "4 GCC Stages & Strict Warnings"],
            why: [
              "Ôn lại sơ đồ tiền xử lý → biên dịch → hợp dịch → liên kết trước khi sửa lỗi.",
              "Review the preprocess → compile → assemble → link pipeline before fixing errors."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day02-stdint-overflow-fixed-point",
            targetUnitId: "u02-3-fixedpoint-io",
            badge: ["Kết nối → 02.3", "Bridge → 02.3"],
            title: ["Tại sao -Wformat -Werror bắt printf uint32_t?", "Why -Wformat -Werror catches uint32_t printf"],
            why: [
              "Cờ -Wall -Werror bạn luyện ở đây chính là chốt chặn bắt sai đặc tả printf khi port sang ARM Cortex-M ở Bài 02.",
              "The -Wall -Werror flags practiced here are what catch mismatched printf specifiers when porting to ARM Cortex-M in Lesson 02."
            ]
          },
          {
            kind: "lesson",
            lessonId: "c-modular-makefile",
            stepIndex: 1,
            badge: ["Bài 07 · Bước 2", "Lesson 07 · Step 2"],
            title: ["Chia nhiều tệp .c/.h & Makefile", "Multi-file .c/.h & Makefile"],
            why: [
              "Hiểu gcc -c tạo sensor.o giúp bạn làm chủ quy tắc build từng tệp trong Makefile.",
              "Understanding gcc -c creating sensor.o prepares you for incremental Makefile builds."
            ]
          }
        ]
      },
      {
        id: "u01-2-gdb",
        code: "01.2",
        title: ["Debug thực chiến với GDB", "Practical GDB Debugging"],
        goal: [
          "Hiểu vai trò -g và lý do cấm -DNDEBUG, dùng thành thạo step/next/continue và conditional breakpoint.",
          "Understand -g and why -DNDEBUG is banned; master step/next/continue and conditional breakpoints."
        ],
        itemIds: ["d1-mcq-ndebug", "d1-mcq-gdb-nav", "d1-short-gdb-cond"],
        chain: {
          prev: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-1-gcc",
            label: ["01.1 4 giai đoạn GCC", "01.1 4 GCC Stages"]
          },
          next: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-3-git",
            label: ["01.3 Quy trình Git sạch", "01.3 Clean Git Workflow"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "c-toolchain-gdb-git",
            stepIndex: 2,
            badge: ["Bài 01 · Bước 3", "Lesson 01 · Step 3"],
            title: ["Gỡ lỗi với GDB: break, step, print, bt", "Debugging with GDB: break, step, print, bt"],
            why: [
              "Xem lại mô phỏng Call Stack 3 tầng khi dừng tại conditional breakpoint.",
              "Revisit the 3-frame Call Stack visualization when pausing at a conditional breakpoint."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day02-stdint-overflow-fixed-point",
            targetUnitId: "u02-2-overflow-tick",
            badge: ["Kết nối → 02.2", "Bridge → 02.2"],
            title: ["Dùng GDB soi quay vòng tick_ms & tràn số", "Use GDB to inspect tick_ms wrap & overflow"],
            why: [
              "Khi học quay vòng uint32_t ở 02.2, bạn dùng chính print/x trong GDB và assert (không -DNDEBUG) để kiểm chứng biên.",
              "In 02.2, you use GDB print/x and assert (without -DNDEBUG) to verify 32-bit rollover edges."
            ]
          }
        ]
      },
      {
        id: "u01-3-git",
        code: "01.3",
        title: ["Quy trình Git sạch & .gitignore", "Clean Git Workflow & .gitignore"],
        goal: [
          "Tránh đưa tệp build (.o/.elf/.exe) lên repo, theo dõi lịch sử xuyên qua lần đổi tên và gỡ tệp đã lỡ commit.",
          "Keep build artifacts (.o/.elf/.exe) out of Git, trace rename history, and untrack committed binaries."
        ],
        itemIds: ["d1-mcq-git-mv", "d1-short-git-follow", "d1-short-git-rm-cached"],
        chain: {
          prev: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-2-gdb",
            label: ["01.2 Debug với GDB", "01.2 GDB Debugging"]
          },
          next: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-4-lab",
            label: ["01.4 Lab tổng hợp Bài 01", "01.4 Lesson 01 Synthesis Lab"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "c-toolchain-gdb-git",
            stepIndex: 3,
            badge: ["Bài 01 · Bước 4", "Lesson 01 · Step 4"],
            title: ["Git sạch cho dự án C/STM32", "Clean Git for C/STM32 Projects"],
            why: [
              "Ôn lại luồng Working Tree → Staging → Commit và cơ chế phát hiện rename theo độ giống nội dung.",
              "Review Working Tree → Staging → Commit and content-similarity rename detection."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day01-toolchain-gdb-git",
            targetUnitId: "u01-4-lab",
            badge: ["Thực chiến → 01.4", "Hands-on → 01.4"],
            title: ["Áp dụng .gitignore & GDB trong Lab 01.4", "Apply .gitignore & GDB in Lab 01.4"],
            why: [
              "Chuyển sang bài điền code để thực hành trực tiếp .gitignore STM32 và lệnh GDB 3 tầng.",
              "Move to fill-in-code exercises to apply STM32 .gitignore and 3-frame GDB commands."
            ]
          }
        ]
      },
      {
        id: "u01-4-lab",
        code: "01.4",
        title: ["Lab tổng hợp & Cầu nối sang Bài 02", "Synthesis Lab & Bridge to Lesson 02"],
        goal: [
          "Điền code sửa 3 lỗi GCC, viết guard chống NULL trong FizzBuzz, phiên GDB 3 tầng và nối sang kiểu dữ liệu Bài 02.",
          "Fix 3 GCC bugs, write NULL-safe FizzBuzz guards, complete a 3-frame GDB session, and bridge into Lesson 02 types."
        ],
        itemIds: ["d1-code-fix-3-bugs", "d1-code-fizzbuzz-guard", "d1-code-gdb-gitignore", "d1-mcq-bridge-wformat"],
        chain: {
          prev: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-3-git",
            label: ["01.3 Quy trình Git sạch", "01.3 Clean Git"]
          },
          next: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-1-stdint",
            label: ["02.1 <stdint.h> & Miền vật lý", "02.1 <stdint.h> & Physical Ranges"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "c-toolchain-gdb-git",
            stepIndex: 4,
            badge: ["Bài 01 · Bước 5 (LAB)", "Lesson 01 · Step 5 (LAB)"],
            title: ["Khung 6 bước & Bài thực hành ngày 01", "6-Step Framework & Day 01 Lab"],
            why: [
              "Đối chiếu hợp đồng tick_classify & run_fizzbuzz_sim với bài tập gốc 04_practice_exercises.md.",
              "Compare tick_classify & run_fizzbuzz_sim contracts against 04_practice_exercises.md."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day02-stdint-overflow-fixed-point",
            targetUnitId: "u02-1-stdint",
            badge: ["Sang Bài 02 → 02.1", "Next Lesson → 02.1"],
            title: ["<stdint.h> & Chọn kiểu từ miền vật lý", "<stdint.h> & Physical Range Types"],
            why: [
              "Sau khi nắm vững GCC/GDB/Git, bước tiếp theo là chọn đúng độ rộng bit và chống tràn số trên MCU.",
              "With GCC/GDB/Git solid, the next step is choosing exact bit widths and preventing MCU overflow."
            ]
          }
        ]
      }
    ],
    items: [
      // === MCQ ===
      {
        id: "d1-mcq-stages",
        type: "mcq",
        difficulty: "core",
        points: 5,
        topic: ["4 giai đoạn GCC & Linker", "4 GCC Stages & Linker"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 0 },
        prompt: [
          "Chương trình `main.c` gọi `adc_read()` khai báo trong `sensor.h`, nhưng lệnh biên dịch quên truyền tệp `sensor.o`. Lỗi `undefined reference to 'adc_read'` xảy ra ở giai đoạn nào của GCC?",
          "`main.c` calls `adc_read()` declared in `sensor.h`, but the build command omits `sensor.o`. Which GCC stage reports `undefined reference to 'adc_read'`?"
        ],
        options: [
          ["Tiền xử lý (`gcc -E`) — không tìm thấy tệp header", "Preprocessing (`gcc -E`) — header file not found"],
          ["Biên dịch (`gcc -S`) — sai cú pháp lời gọi hàm", "Compilation (`gcc -S`) — invalid function call syntax"],
          ["Hợp dịch (`gcc -c`) — không sinh được mã máy `.o`", "Assembly (`gcc -c`) — cannot emit `.o` object code"],
          ["Liên kết (Linker `ld`) — thiếu định nghĩa hàm khi ghép các tệp `.o`", "Linking (Linker `ld`) — missing function definition while combining `.o` files"]
        ],
        correctIndex: 3,
        explain: [
          "Header `sensor.h` chỉ cung cấp nguyên mẫu (prototype) nên 3 bước `-E`, `-S`, `-c` đều qua sạch. Tới bước **Linker (bước 4)**, trình liên kết mới ghép các `.o` và báo `undefined reference` vì thiếu `sensor.o`.",
          "`sensor.h` only provides the prototype, so `-E`, `-S`, and `-c` all succeed. Only at **Linking (stage 4)** does the linker resolve symbols across `.o` files and report `undefined reference`."
        ]
      },
      {
        id: "d1-mcq-pedantic",
        type: "mcq",
        difficulty: "classic",
        points: 5,
        topic: ["Cờ cảnh báo & Chuẩn C17", "Warning Flags & C17 Standard"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 1 },
        prompt: [
          "Dòng `uint8_t mask = 0b10100101;` biên dịch với `-std=c17 -Wall -Wextra -Wpedantic -Werror` bị từ chối. Nguyên nhân chính xác là gì và cách viết chuẩn C17 nào đúng?",
          "`uint8_t mask = 0b10100101;` fails under `-std=c17 -Wall -Wextra -Wpedantic -Werror`. Why, and what is the standard C17 replacement?"
        ],
        options: [
          ["`0b...` là phần mở rộng của GCC (chưa có trong chuẩn C17) → đổi sang `0xA5U`", "`0b...` is a GCC extension (not in ISO C17) → write `0xA5U`"],
          ["`uint8_t` không chứa đủ 8 bit nhị phân → đổi sang `uint16_t`", "`uint8_t` cannot hold 8 binary bits → use `uint16_t`"],
          ["`-Wall` cấm viết số nhị phân → bỏ `-Wall` là xong", "`-Wall` forbids binary literals → remove `-Wall`"],
          ["Thiếu hậu tố `B` ở cuối hằng nhị phân → viết `0b10100101B`", "Missing `B` suffix → write `0b10100101B`"]
        ],
        correctIndex: 0,
        explain: [
          "Hằng nhị phân `0b...` chỉ mới vào chuẩn ở **C23**, còn trong C17 nó là GCC extension nên `-Wpedantic` cảnh báo và `-Werror` nâng thành lỗi. Dùng hằng thập lục phân `0xA5U` (`1010` = `A`, `0101` = `5`) là chuẩn C17 khả chuyển.",
          "Binary literals `0b...` were standardized in **C23**, not C17. `-Wpedantic` flags non-ISO extensions and `-Werror` turns it into an error. Use hexadecimal `0xA5U` (`1010` = `A`, `0101` = `5`)."
        ]
      },
      {
        id: "d1-mcq-linecol",
        type: "mcq",
        difficulty: "realworld",
        points: 5,
        topic: ["Đọc lỗi file:line:col", "Reading file:line:col Diagnostics"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 1 },
        codeSnippet: "main.c:18:5: error: expected ';' before 'return'\n   18 |     return 0;\n      |     ^~~~~~",
        prompt: [
          "Nhìn thông báo lỗi GCC trên, nhận định nào **ĐÚNG** về vị trí lỗi thực tế và chiến lược sửa lỗi?",
          "Given the GCC error above, which statement is **TRUE** about the real bug location and fixing strategy?"
        ],
        options: [
          ["Dấu `;` luôn bị thiếu ở cuối dòng 18, cần sửa từ lỗi cuối danh sách lên trên", "The missing `;` is always at the end of line 18; fix errors bottom-up"],
          ["`18:5` là nơi GCC phát hiện token bất ngờ (`return`); dấu `;` thường thiếu ở **cuối dòng 17**, và luôn sửa từ **lỗi đầu tiên** trên cùng xuống", "`18:5` is where GCC hit the unexpected `return` token; the `;` is usually missing at the **end of line 17**, and always fix from the **first** error downward"],
          ["Cột `5` nghĩa là có 5 lỗi cú pháp ẩn trong hàm `main`", "Column `5` means 5 hidden syntax errors exist in `main`"],
          ["Chỉ cần thêm `-Wno-error` để GCC tự chèn dấu `;` còn thiếu", "Just pass `-Wno-error` so GCC auto-inserts the missing `;`"]
        ],
        correctIndex: 1,
        explain: [
          "Trình phân tích cú pháp đọc qua dòng 17 không thấy `;`, chỉ khi chạm từ khóa `return` ở dòng 18 cột 5 nó mới kết luận thiếu `;`. Một lỗi cú pháp đầu tiên có thể kéo theo hàng chục lỗi dây chuyền phía dưới nên **luôn sửa lỗi đầu tiên trước**.",
          "The parser scans past line 17 and only realizes `;` is missing when it sees `return` at line 18, column 5. One early syntax error cascades into many bogus errors below, so **always fix the first error first**."
        ]
      },
      {
        id: "d1-mcq-ndebug",
        type: "mcq",
        difficulty: "classic",
        points: 5,
        topic: ["Cờ -g & Cấm -DNDEBUG", "-g Flag & Why -DNDEBUG Is Banned"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 2 },
        prompt: [
          "Vì sao khi biên dịch bài kiểm thử C nhúng ta **bắt buộc dùng `-g`** và **cấm thêm `-DNDEBUG`**?",
          "Why must we compile C lab tests **with `-g`** and **never add `-DNDEBUG`**?"
        ],
        options: [
          ["`-g` gắn thông tin debug (tên biến, số dòng) cho GDB; còn `-DNDEBUG` vô hiệu hóa mọi `assert()`, làm bài test luôn 'pass giả'", "`-g` embeds debug symbols (variables, line numbers) for GDB; `-DNDEBUG` strips out every `assert()`, causing false passes"],
          ["`-g` giúp chương trình chạy nhanh hơn; `-DNDEBUG` làm chậm chương trình", "`-g` makes code faster; `-DNDEBUG` slows execution down"],
          ["`-DNDEBUG` tắt luôn `-Wall` và `-Werror` của GCC", "`-DNDEBUG` disables GCC's `-Wall` and `-Werror`"],
          ["`-g` tự động kiểm tra tràn mảng lúc chạy thay cho ASan", "`-g` automatically checks out-of-bounds memory access instead of ASan"]
        ],
        correctIndex: 0,
        explain: [
          "Không có `-g`, GDB không biết tên biến cục bộ hay dòng nguồn để `break`/`print`. Còn `-DNDEBUG` làm macro `assert(expr)` biến thành `((void)0)` — mọi ca kiểm chứng bị xóa sạch!",
          "Without `-g`, GDB lacks DWARF line/symbol info for `break` and `print`. `-DNDEBUG` turns `assert(expr)` into a no-op `((void)0)`, silently skipping all self-checks!"
        ]
      },
      {
        id: "d1-mcq-gdb-nav",
        type: "mcq",
        difficulty: "core",
        points: 5,
        topic: ["GDB: next vs step vs continue", "GDB: next vs step vs continue"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 2 },
        codeSnippet: "int32_t mv = adc_to_mv(raw, 3300U);",
        prompt: [
          "GDB đang dừng ngay tại dòng trên. Bạn muốn **đi vào bên trong** thân hàm `adc_to_mv` để soi từng phép tính, bạn gõ lệnh nào?",
          "GDB is paused at the line above. Which command steps **into** `adc_to_mv` to inspect its internals?"
        ],
        options: [
          ["`next` (`n`) — chạy qua toàn bộ hàm như một bước", "`next` (`n`) — executes the whole call as one step"],
          ["`step` (`s`) — bước vào dòng đầu tiên bên trong `adc_to_mv`", "`step` (`s`) — enters the first line inside `adc_to_mv`"],
          ["`continue` (`c`) — chạy thẳng tới breakpoint kế tiếp hoặc kết thúc", "`continue` (`c`) — resumes until the next breakpoint or exit"],
          ["`backtrace` (`bt`) — in ngăn xếp gọi hàm hiện tại", "`backtrace` (`bt`) — prints the current call stack"]
        ],
        correctIndex: 1,
        explain: [
          "`step` (`s`) đi **vào trong** hàm con (step into); `next` (`n`) bước **qua** lời gọi hàm (step over); `continue` (`c`) chạy tiếp không dừng cho tới breakpoint sau hoặc hết chương trình.",
          "`step` (`s`) steps **into** the callee; `next` (`n`) steps **over** the call; `continue` (`c`) resumes execution until the next breakpoint or program exit."
        ]
      },
      {
        id: "d1-mcq-git-mv",
        type: "mcq",
        difficulty: "realworld",
        points: 5,
        topic: ["Git: Đổi tên tệp & git add an toàn", "Git: File Renames & Safe Staging"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 3 },
        prompt: [
          "Một học viên đổi tên `day05.c` thành `loop_practice.c` bằng Windows Explorer (không sửa nội dung) rồi commit. Nhận định nào **ĐÚNG** về cách Git xử lý lịch sử đổi tên?",
          "A student renames `day05.c` to `loop_practice.c` in Windows Explorer (without editing content) and commits. Which statement is **TRUE** about how Git tracks renames?"
        ],
        options: [
          ["Git chỉ lưu lịch sử đổi tên nếu dùng `git mv`; dùng Explorer là mất vĩnh viễn", "Git only keeps rename history if `git mv` was used; Explorer permanently loses it"],
          ["Git **không** lưu thao tác đổi tên mà phát hiện theo **độ giống nội dung**; dù dùng `git mv` hay Explorer đều cần `git log --follow` để xem xuyên qua lần đổi tên", "Git does **not** store rename metadata — it detects renames by **content similarity**; either way you need `git log --follow` to trace across the rename"],
          ["`git add -A` tự động bật `--follow` cho mọi lệnh `git log` về sau", "`git add -A` automatically enables `--follow` for all future `git log` calls"],
          ["Đổi tên + viết lại toàn bộ 100% nội dung tệp trong cùng 1 commit thì Git vẫn nhận ra là đổi tên", "Renaming and rewriting 100% of the file in the same commit is still detected as a rename"]
        ],
        correctIndex: 1,
        explain: [
          "Git lưu snapshot nội dung (blob), không lưu thao tác rename. `git mv` chỉ là tiện ích gộp `mv` + `git add` cả đường dẫn cũ và mới. Nếu vừa đổi tên vừa viết lại quá nhiều nội dung trong cùng 1 commit, độ giống giảm dưới ngưỡng (mặc định 50%) và Git sẽ coi là xóa tệp cũ + thêm tệp mới.",
          "Git stores content snapshots, not rename operations. `git mv` is just shorthand for moving and staging both old and new paths. If you rename AND heavily rewrite the file in one commit, similarity drops below the threshold (default 50%) and Git sees delete + add."
        ]
      },

      // === SHORT ANSWER ===
      {
        id: "d1-short-gcc-c",
        type: "short",
        difficulty: "core",
        points: 5,
        topic: ["GCC: Biên dịch ra object file", "GCC: Compile to Object File"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 0 },
        prompt: [
          "Gõ lệnh GCC biên dịch riêng tệp `sensor.c` thành tệp đối tượng `sensor.o` (**không** chạy linker).",
          "Type the GCC command to compile `sensor.c` into object file `sensor.o` (**without** running the linker)."
        ],
        placeholder: ["Ví dụ: gcc -c ...", "e.g. gcc -c ..."],
        hint: [
          "Dùng cờ `-c` để dừng sau bước hợp dịch (Assembler).",
          "Use the `-c` flag to stop after assembly."
        ],
        sampleAnswer: "gcc -c sensor.c -o sensor.o",
        accept: [
          "gcc -c sensor.c -o sensor.o",
          "gcc -c sensor.c",
          "gcc -o sensor.o -c sensor.c",
          "gcc sensor.c -c -o sensor.o",
          "gcc sensor.c -c"
        ],
        explain: [
          "Cờ `-c` chạy 3 bước đầu (`-E` → `-S` → assembler) rồi dừng lại tạo `sensor.o`, rất quan trọng trong dự án nhiều tệp C và `Makefile`.",
          "`-c` runs preprocessing, compilation, and assembly to produce `sensor.o` without linking — essential for multi-file builds and `Makefile`s."
        ]
      },
      {
        id: "d1-short-gdb-cond",
        type: "short",
        difficulty: "realworld",
        points: 5,
        topic: ["GDB: Conditional Breakpoint", "GDB: Conditional Breakpoint"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 2 },
        prompt: [
          "Trong `gdb`, vòng lặp ở dòng `42` chạy 1000 lần. Gõ lệnh đặt **breakpoint có điều kiện** tại dòng `42` chỉ dừng đúng lượt `i == 15`.",
          "In `gdb`, a loop at line `42` runs 1000 times. Type the command to set a **conditional breakpoint** at line `42` stopping only when `i == 15`."
        ],
        placeholder: ["Ví dụ: break 42 if ...", "e.g. break 42 if ..."],
        hint: [
          "Cú pháp: `break <dòng> if <điều_kiện>` (hoặc viết tắt `b`).",
          "Syntax: `break <line> if <condition>` (or shorthand `b`)."
        ],
        sampleAnswer: "break 42 if i == 15",
        accept: [
          /^(break|b)\s+42\s+if\s+\(?\s*i\s*==\s*15\s*\)?$/i
        ],
        explain: [
          "Conditional breakpoint (`break 42 if i == 15`) giúp nhảy thẳng tới lượt lỗi mà không phải gõ `next`/`continue` thủ công hàng trăm lần.",
          "A conditional breakpoint (`break 42 if i == 15`) jumps straight to the failing iteration instead of stepping manually."
        ]
      },
      {
        id: "d1-short-git-follow",
        type: "short",
        difficulty: "realworld",
        points: 5,
        topic: ["Git: Lịch sử xuyên qua lần đổi tên", "Git: History Across Renames"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 3 },
        prompt: [
          "Sau khi đổi tên `sensor.c` → `temp_sensor.c`, gõ cờ (flag) cần thêm vào `git log` để xem trọn lịch sử commit xuyên qua lần đổi tên.",
          "After renaming `sensor.c` → `temp_sensor.c`, type the flag (or full `git log` command) needed to see history across the rename."
        ],
        placeholder: ["Ví dụ: --...", "e.g. --..."],
        hint: [
          "Một cờ bắt đầu bằng `--f...` gắn vào `git log`.",
          "A flag starting with `--f...` passed to `git log`."
        ],
        sampleAnswer: "git log --follow -- temp_sensor.c",
        accept: [
          "--follow",
          /^git\s+log\s+.*--follow.*$/i
        ],
        explain: [
          "`git log --oneline --follow -- temp_sensor.c` bảo Git lần theo lịch sử của tệp ngược qua các lần đổi tên.",
          "`git log --oneline --follow -- temp_sensor.c` tells Git to follow file history beyond renames."
        ]
      },
      {
        id: "d1-short-git-rm-cached",
        type: "short",
        difficulty: "classic",
        points: 5,
        topic: ["Git: Gỡ tệp build đã lỡ commit", "Git: Untrack Committed Build Artifact"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 3 },
        prompt: [
          "Bạn đã lỡ commit tệp `build_app.exe` rồi mới thêm `*.exe` vào `.gitignore`. Gõ lệnh Git để **ngừng theo dõi** `build_app.exe` mà **KHÔNG xóa tệp trên đĩa**.",
          "You accidentally committed `build_app.exe` before adding `*.exe` to `.gitignore`. Type the Git command to **untrack** it **WITHOUT deleting it from disk**."
        ],
        placeholder: ["Ví dụ: git rm ...", "e.g. git rm ..."],
        hint: [
          "Dùng `git rm` kèm tùy chọn chỉ gỡ khỏi index (staging area).",
          "Use `git rm` with the flag that removes only from the index."
        ],
        sampleAnswer: "git rm --cached build_app.exe",
        accept: [
          "git rm --cached build_app.exe",
          "git rm --cached -- build_app.exe"
        ],
        explain: [
          "`.gitignore` chỉ chặn tệp **chưa được theo dõi** (untracked). Với tệp đã commit, phải chạy `git rm --cached build_app.exe` rồi commit lại để gỡ khỏi repo mà vẫn giữ bản trên ổ đĩa.",
          "`.gitignore` only ignores **untracked** files. Already-tracked files must be removed from the index with `git rm --cached build_app.exe` and committed."
        ]
      },

      // === CODE FILL-IN-THE-BLANKS ===
      {
        id: "d1-code-fix-3-bugs",
        type: "code",
        difficulty: "classic",
        points: 15,
        topic: ["Sửa 3 lỗi biên dịch GCC (-Werror)", "Fixing 3 Classic GCC -Werror Bugs"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 1 },
        prompt: [
          "Đoạn code dưới bị GCC `-std=c17 -Wall -Wextra -Wpedantic -Werror` báo 3 lỗi kinh điển (từ Bài 1 `04_practice_exercises.md`): (1) hằng nhị phân không chuẩn C17, (2) gõ nhầm tên biến `adc_rwa`, (3) sai đặc tả `printf` cho `double`. Điền vào 3 chỗ trống để biên dịch sạch 0 cảnh báo.",
          "This snippet triggers 3 classic `-std=c17 -Wall -Wextra -Wpedantic -Werror` failures: (1) non-C17 binary literal, (2) typo `adc_rwa`, (3) wrong `printf` specifier for `double`. Fill the 3 blanks to compile cleanly."
        ],
        codeLang: "err_lab.c (C17 -Werror)",
        template:
`#include <stdint.h>
#include <stdio.h>

int main(void) {
    /* 1. Thay 0b10100101 bang hang hex chuan C17 */
    uint8_t mask = {{0}};
    uint16_t adc_raw = 2048U;
    double voltage = 1.65;

    /* 2. Sua ten bien bi typo (truoc day la adc_rwa) */
    uint16_t sample = {{1}};

    /* 3. Sua dac ta %d thanh dac ta dung cho double */
    printf("mask=%u raw=%u v={{2}}\\n", mask, sample, voltage);
    return 0;
}`,
        blanks: [
          {
            width: 8,
            placeholder: "0x...",
            accept: ["0xA5U", "0xa5U", "0xA5u", "0xa5u", "0xA5", "0xa5", "165U", "165"],
            canonical: "0xA5U"
          },
          {
            width: 10,
            placeholder: "biến...",
            accept: ["adc_raw"],
            canonical: "adc_raw"
          },
          {
            width: 7,
            placeholder: "%...",
            accept: ["%f", "%.2f", "%.1f", "%.3f", "%lf", "%.2lf", "%g"],
            canonical: "%.2f"
          }
        ],
        hint: [
          "1010 = 0xA, 0101 = 0x5 → `0xA5U`. Biến đã khai báo là `adc_raw`. `double` trong `printf` dùng `%f` hoặc `%.2f`.",
          "1010 = 0xA, 0101 = 0x5 → `0xA5U`. The declared variable is `adc_raw`. `double` in `printf` uses `%f` or `%.2f`."
        ],
        explain: [
          "Cả 3 đều là lỗi thực chiến hay gặp nhất tuần đầu: `-Wpedantic` bắt `0b...` không thuộc C17, `undeclared identifier` bắt typo biến, và `-Wformat` (trong `-Wall`) bắt sai đặc tả `printf` (`%d` cho `double` là UB!).",
          "All 3 are top week-1 bugs: `-Wpedantic` catches non-C17 `0b...`, undeclared identifier catches typos, and `-Wformat` catches mismatched `printf` specifiers (`%d` for `double` is UB!)."
        ]
      },
      {
        id: "d1-code-fizzbuzz-guard",
        type: "code",
        difficulty: "realworld",
        points: 15,
        topic: ["Phòng thủ NULL & Hợp đồng hàm (Bài 2)", "NULL Guard & Function Contract (Ex 2)"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 4 },
        prompt: [
          "Hoàn thiện `tick_classify` và `run_fizzbuzz_sim` (từ Bài 2 `04_practice_exercises.md`): kiểm tra `limit == 0U` hoặc con trỏ `NULL` trước khi ghi, rồi đếm số mốc chia hết cho cả 3 và 5 (mốc 15, 30, ...).",
          "Complete `tick_classify` and `run_fizzbuzz_sim`: guard against `limit == 0U` or `NULL` pointer before dereferencing, then count ticks divisible by both 3 and 5."
        ],
        codeLang: "submission.c (Day 01)",
        template:
`#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

uint8_t tick_classify(uint32_t tick) {
    if ({{0}}) return 3U; /* FizzBuzz */
    if (tick % 3U == 0U) return 1U;
    if (tick % 5U == 0U) return 2U;
    return 0U;
}

bool run_fizzbuzz_sim(uint32_t limit, uint32_t *out_cnt) {
    if ({{1}}) {
        return false;
    }
    uint32_t cnt = 0U;
    for (uint32_t i = 1U; i <= limit; i++) {
        if (tick_classify(i) == 3U) {
            cnt++;
        }
    }
    {{2}} = cnt;
    return true;
}`,
        blanks: [
          {
            width: 24,
            placeholder: "tick % ...",
            accept: [
              "tick % 15U == 0U",
              "tick % 15 == 0",
              "tick % 15U == 0",
              "(tick % 3U == 0U) && (tick % 5U == 0U)",
              "tick % 3U == 0U && tick % 5U == 0U",
              "tick % 3 == 0 && tick % 5 == 0",
              "(tick % 3 == 0) && (tick % 5 == 0)",
              "tick % 5U == 0U && tick % 3U == 0U",
              "tick % 5 == 0 && tick % 3 == 0"
            ],
            canonical: "tick % 15U == 0U"
          },
          {
            width: 30,
            placeholder: "limit == 0U || ...",
            accept: [
              "limit == 0U || out_cnt == NULL",
              "limit == 0 || out_cnt == NULL",
              "out_cnt == NULL || limit == 0U",
              "out_cnt == NULL || limit == 0",
              "limit == 0U || !out_cnt",
              "!out_cnt || limit == 0U",
              "limit == 0 || !out_cnt",
              "!out_cnt || limit == 0"
            ],
            canonical: "limit == 0U || out_cnt == NULL"
          },
          {
            width: 10,
            placeholder: "*out_...",
            accept: ["*out_cnt"],
            canonical: "*out_cnt"
          }
        ],
        hint: [
          "Chia hết cho cả 3 và 5 là `tick % 15U == 0U` (phải kiểm tra TRƯỚC nhánh 3 và 5!). Guard kiểm tra `limit == 0U || out_cnt == NULL`. Ghi kết quả qua con trỏ `*out_cnt = cnt;`.",
          "Divisible by both 3 and 5 is `tick % 15U == 0U` (checked BEFORE 3 or 5!). Guard checks `limit == 0U || out_cnt == NULL`. Write result via `*out_cnt = cnt;`."
        ],
        explain: [
          "Luôn kiểm tra điều kiện hẹp hơn (`% 15U`) trước, và **luôn kiểm tra `out_cnt == NULL`** trước khi ghi `*out_cnt = cnt` để không gây Segmentation Fault (trên PC) hoặc HardFault (trên STM32).",
          "Always check the stricter condition (`% 15U`) first, and guard `out_cnt == NULL` before dereferencing `*out_cnt` to prevent SegFault (PC) or HardFault (STM32)."
        ]
      },
      {
        id: "d1-code-gdb-gitignore",
        type: "code",
        difficulty: "core",
        points: 10,
        topic: ["Phiên GDB 3 tầng & .gitignore STM32", "3-Frame GDB Session & STM32 .gitignore"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 2 },
        prompt: [
          "Điền 2 lệnh GDB (bước vào hàm con và in toàn bộ ngăn xếp gọi hàm) cùng 1 mẫu `.gitignore` chặn tệp firmware ELF của STM32.",
          "Fill in 2 GDB commands (step into callee and print full call stack) plus 1 `.gitignore` pattern blocking STM32 ELF firmware binaries."
        ],
        codeLang: "gdb + .gitignore",
        template:
`# Phien GDB dang dung tai: tick_classify(i) khi i == 15
(gdb) {{0}}     # buoc VAO ben trong ham tick_classify
(gdb) {{1}}     # in du 3 frame: tick_classify -> run_fizzbuzz_sim -> main

# Trong tep .gitignore cho du an C / STM32:
*.o
*.bin
*.hex
{{2}}           # chan tep thuc thi ELF cua MCU`,
        blanks: [
          {
            width: 9,
            placeholder: "lệnh GDB",
            matchMode: "text",
            accept: ["step", "s"],
            canonical: "step"
          },
          {
            width: 11,
            placeholder: "lệnh GDB",
            matchMode: "text",
            accept: ["bt", "backtrace"],
            canonical: "bt"
          },
          {
            width: 8,
            placeholder: "*.???",
            matchMode: "text",
            accept: ["*.elf"],
            canonical: "*.elf"
          }
        ],
        hint: [
          "Bước vào hàm: `step` (hoặc `s`). In call stack: `bt` (hoặc `backtrace`). Tệp ELF: `*.elf`.",
          "Step into: `step` (or `s`). Print call stack: `bt` (or `backtrace`). ELF files: `*.elf`."
        ],
        explain: [
          "`step` đưa con trỏ vào bên trong `tick_classify`, còn `bt` (`backtrace`) cho thấy toàn bộ chuỗi gọi từ `main` xuống — cực kỳ hữu ích khi truy vết HardFault hoặc lỗi logic sâu nhiều tầng.",
          "`step` enters `tick_classify`, and `bt` (`backtrace`) prints the entire call chain from `main` — indispensable when tracing deep bugs or MCU HardFaults."
        ]
      },
      {
        id: "d1-mcq-bridge-wformat",
        type: "mcq",
        difficulty: "classic",
        points: 10,
        topic: ["Kết nối Bài 01 ↔ Bài 02: -Wformat -Werror & uint32_t", "Bridge L01 ↔ L02: -Wformat -Werror & uint32_t"],
        reviewLink: { lessonId: "c-types-io", stepIndex: 2 },
        codeSnippet: "/* Bien dich cho ARM Cortex-M voi -Wall -Werror */\nuint32_t tick = 50000U;\nprintf(\"tick=%u\\n\", tick);",
        prompt: [
          "**Câu hỏi kết nối Bài 01 ↔ Bài 02:** Đoạn mã trên biên dịch sạch trên PC x86-64 nhưng báo lỗi `-Wformat` dưới `-Werror` khi chuyển sang ARM Cortex-M. Kết hợp kiến thức cờ cảnh báo (Bài 01) và `<inttypes.h>` (Bài 02), cách xử lý đúng chuẩn là gì?",
          "**Bridge L01 ↔ L02:** This compiles on x86-64 but fails `-Wformat` under `-Werror` on ARM Cortex-M. Combining warning flags (L01) and `<inttypes.h>` (L02), what is the proper fix?"
        ],
        options: [
          ["Tắt `-Werror` khi biên dịch cho ARM để bỏ qua cảnh báo", "Remove `-Werror` on ARM builds to ignore the warning"],
          ["Giữ nguyên `-Wall -Werror` và đổi đặc tả sang `printf(\"tick=%\" PRIu32 \"\\n\", tick);` với `#include <inttypes.h>`", "Keep `-Wall -Werror` and switch to `printf(\"tick=%\" PRIu32 \"\\n\", tick);` with `#include <inttypes.h>`"],
          ["Đổi `uint32_t` về `int` để `%d` lúc nào cũng khớp", "Change `uint32_t` back to `int` so `%d` always matches"],
          ["Thêm `-DNDEBUG` để tắt kiểm tra định dạng của `printf`", "Add `-DNDEBUG` to disable `printf` format checks"]
        ],
        correctIndex: 1,
        explain: [
          "Đây là mối nối sống còn giữa Bài 01 và Bài 02: `-Wall -Werror` (Bài 01) giúp phát hiện ngay `uint32_t` trên ARM là `unsigned long` (`%lu`) chứ không phải `unsigned int` (`%u`). Không bao giờ tắt `-Werror` — hãy dùng `PRIu32` từ `<inttypes.h>` (Bài 02) để code chạy sạch trên mọi chip!",
          "This is the vital link between L01 and L02: `-Wall -Werror` (L01) catches that `uint32_t` on ARM is `unsigned long` (`%lu`), not `unsigned int` (`%u`). Never silence `-Werror` — use `PRIu32` from `<inttypes.h>` (L02) for portable builds!"
        ]
      }
    ]
  },

  // =========================================================================
  // DECK 2: 02-variables-data-types (<stdint.h>, Overflow & Fixed-point)
  // =========================================================================
  {
    id: "day02-stdint-overflow-fixed-point",
    lessonId: "c-types-io",
    folder: "c-nhung/02-variables-data-types",
    badge: ["Bài 02", "Lesson 02"],
    title: [
      "<stdint.h>, Chống tràn & Fixed-point",
      "<stdint.h>, Overflow & Fixed-point"
    ],
    subtitle: [
      "Các bài kinh điển nhúng: quay vòng tick_ms 49.7 ngày, trung bình ADC 12-bit, đổi °C→°F không float, và BMS µAh chống tràn int32_t.",
      "Classic embedded problems: 49.7-day tick_ms wrap, 12-bit ADC rounding, integer °C→°F, and BMS µAh without int32_t overflow."
    ],
    units: [
      {
        id: "u02-1-stdint",
        code: "02.1",
        title: ["<stdint.h> & Miền vật lý MCU", "<stdint.h> & MCU Physical Ranges"],
        goal: [
          "Chọn đúng kiểu có độ rộng bit cố định từ dải vật lý, tính ngưỡng tràn accumulator trên MCU 16-bit & 32-bit.",
          "Pick exact-width types from physical ranges and calculate accumulator overflow thresholds on 16/32-bit MCUs."
        ],
        itemIds: ["d2-mcq-portability", "d2-mcq-physical-range", "d2-short-bms-sum", "d2-short-adc-samples"],
        chain: {
          prev: {
            deckId: "day01-toolchain-gdb-git",
            unitId: "u01-4-lab",
            label: ["01.4 Lab tổng hợp Bài 01", "01.4 Lesson 01 Lab"]
          },
          next: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-2-overflow-tick",
            label: ["02.2 Tràn số, UB & tick_ms", "02.2 Overflow, UB & tick_ms"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "b01-memory-types",
            stepIndex: 2,
            badge: ["Bài 05 · Bước 3", "Lesson 05 · Step 3"],
            title: ["Kiểu dữ liệu kích thước cố định & SRAM", "Fixed-Width Types & SRAM Layout"],
            why: [
              "Xem trực quan số byte chiếm dụng trong SRAM và lý do không dùng int/long trần trên MCU.",
              "Visualize SRAM byte widths and why raw int/long breaks MCU portability."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day02-stdint-overflow-fixed-point",
            targetUnitId: "u02-4-lab-bms",
            badge: ["Áp dụng → 02.4", "Apply → 02.4"],
            title: ["Viết avg4_u12 & bms_charge_uah_step", "Code avg4_u12 & bms_charge_uah_step"],
            why: [
              "Các con số ngưỡng 16 mẫu ADC và 134,400 mV ở đây sẽ dùng trực tiếp khi cài đặt 3 hàm kinh điển ở 02.4.",
              "The 16-sample ADC limit and 134,400 mV BMS sum directly guide the classic functions in 02.4."
            ]
          }
        ]
      },
      {
        id: "u02-2-overflow-tick",
        code: "02.2",
        title: ["Tràn số, UB & Quay vòng tick_ms", "Overflow, UB & tick_ms Rollover"],
        goal: [
          "Phân biệt tràn unsigned (modulo 2^N) vs tràn signed (UB), bẫy tích trung gian 16-bit và timeout quay vòng 49.7 ngày.",
          "Separate unsigned wrap (mod 2^N) from signed UB, 16-bit intermediate overflow, and 49.7-day tick_ms rollover."
        ],
        itemIds: ["d2-mcq-signed-ub", "d2-mcq-tick-wrap", "d2-short-tick-diff", "d2-mcq-intermediate"],
        chain: {
          prev: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-1-stdint",
            label: ["02.1 <stdint.h> & Miền vật lý", "02.1 <stdint.h> & Ranges"]
          },
          next: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-3-fixedpoint-io",
            label: ["02.3 Fixed-point & <inttypes.h>", "02.3 Fixed-point & <inttypes.h>"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "b01-memory-types",
            stepIndex: 5,
            badge: ["Bài 05 · Bước 6", "Lesson 05 · Step 6"],
            title: ["Vòng tròn Modulo & Quay vòng 49.7 ngày", "Modulo Ring & 49.7-Day Rollover"],
            why: [
              "Xem sơ đồ vòng tròn uint32_t để thấy vì sao (uint32_t)(now - start) luôn đúng qua mốc 0xFFFFFFFF.",
              "Inspect the uint32_t ring diagram to see why (uint32_t)(now - start) stays exact across 0xFFFFFFFF."
            ]
          },
          {
            kind: "lesson",
            lessonId: "c-operators-conversions",
            stepIndex: 1,
            badge: ["Bài 03 · Bước 2–3", "Lesson 03 · Steps 2–3"],
            title: ["Chuyển kiểu ngầm & Bẫy Signed/Unsigned", "Implicit Conversions & Signed/Unsigned Traps"],
            why: [
              "Nối thẳng sang Bài 03 về Integer Promotion để hiểu sâu hơn vì sao biểu thức 16-bit bị tràn trước khi gán.",
              "Connects directly to Lesson 03 on Integer Promotion and intermediate overflow."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day01-toolchain-gdb-git",
            targetUnitId: "u01-2-gdb",
            badge: ["Liên kết ← 01.2", "Link ← 01.2"],
            title: ["Ôn lại GDB & cấm -DNDEBUG", "Review GDB & Never -DNDEBUG"],
            why: [
              "Dùng GDB + UBSan (-fsanitize=undefined) từ Bài 01 để phát hiện ngay UB tràn số có dấu lúc chạy.",
              "Use GDB + UBSan (-fsanitize=undefined) from L01 to catch signed overflow UB at runtime."
            ]
          }
        ]
      },
      {
        id: "u02-3-fixedpoint-io",
        code: "02.3",
        title: ["Fixed-point, Float & <inttypes.h>", "Fixed-point, Float & <inttypes.h>"],
        goal: [
          "Tránh bẫy float ==, chọn fixed-point trên MCU không FPU, phân biệt /4095 vs >>12, const Flash và printf khả chuyển.",
          "Avoid float == traps, choose fixed-point on FPU-less MCUs, compare /4095 vs >>12, const Flash, and portable printf."
        ],
        itemIds: ["d2-mcq-float-trap", "d2-mcq-adc-const", "d2-short-priu32", "d2-code-timeout-printf"],
        chain: {
          prev: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-2-overflow-tick",
            label: ["02.2 Tràn số & tick_ms", "02.2 Overflow & tick_ms"]
          },
          next: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-4-lab-bms",
            label: ["02.4 Lab kinh điển: ADC, °C→°F & BMS", "02.4 Classic Lab: ADC, °C→°F & BMS"]
          }
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "c-types-io",
            stepIndex: 2,
            badge: ["Bài 02 · Bước 3", "Lesson 02 · Step 3"],
            title: ["printf khả chuyển với <inttypes.h>", "Portable printf with <inttypes.h>"],
            why: [
              "Xem lại bảng macro PRIu32, PRId16, PRIx8 giúp sạch cảnh báo -Wformat trên cả PC và STM32.",
              "Review PRIu32, PRId16, PRIx8 macros for warning-free -Wformat across PC and STM32."
            ]
          },
          {
            kind: "lesson",
            lessonId: "e-divider-adc",
            stepIndex: 1,
            badge: ["Bài 17 · Bước 2", "Lesson 17 · Step 2"],
            title: ["ADC 12-bit & Sai số lượng tử hóa 1 LSB", "12-bit ADC & 1 LSB Quantization"],
            why: [
              "Kết nối sang phần Điện tử: tại sao chênh lệch giữa /4095 và >>12 xấp xỉ đúng 1 LSB (~0.8 mV ở 3.3 V).",
              "Connects to Electronics: why /4095 vs >>12 differs by roughly 1 LSB (~0.8 mV at 3.3 V)."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day01-toolchain-gdb-git",
            targetUnitId: "u01-1-gcc",
            badge: ["Liên kết ← 01.1", "Link ← 01.1"],
            title: ["Cờ -Wall -Werror bắt sai đặc tả printf", "-Wall -Werror catching printf mismatches"],
            why: [
              "Ôn lại cách đọc cảnh báo [-Wformat] từ 01.1 khi biên dịch chéo.",
              "Revisit reading [-Wformat] diagnostics from 01.1 during cross-compilation."
            ]
          }
        ]
      },
      {
        id: "u02-4-lab-bms",
        code: "02.4",
        title: ["Lab kinh điển: ADC, °C→°F & BMS µAh", "Classic Lab: ADC, °C→°F & BMS µAh"],
        goal: [
          "Hoàn thiện 3 hàm nhúng kinh điển không dùng float (làm tròn dương/âm, chống tràn int64_t) và nối UBSan + assert từ Bài 01.",
          "Complete 3 classic float-free embedded functions (signed rounding, int64_t safety) and connect UBSan + assert from L01."
        ],
        itemIds: ["d2-code-avg4-adc", "d2-code-c-to-f", "d2-code-bms-uah", "d2-mcq-bridge-ubsan"],
        chain: {
          prev: {
            deckId: "day02-stdint-overflow-fixed-point",
            unitId: "u02-3-fixedpoint-io",
            label: ["02.3 Fixed-point & <inttypes.h>", "02.3 Fixed-point & <inttypes.h>"]
          },
          next: null
        },
        connections: [
          {
            kind: "lesson",
            lessonId: "b01-memory-types",
            stepIndex: 6,
            badge: ["Bài 05 · Bước 7", "Lesson 05 · Step 7"],
            title: ["Số dấu phẩy cố định (Fixed-point)", "Fixed-point Arithmetic"],
            why: [
              "Ôn lại công thức làm tròn nửa ra xa 0 cho cả số âm trước khi viết c_x100_to_f_x10 và bms_charge_uah_step.",
              "Review round-half-away-from-zero for negative numbers before coding c_x100_to_f_x10 and bms_charge_uah_step."
            ]
          },
          {
            kind: "practice",
            targetDeckId: "day01-toolchain-gdb-git",
            targetUnitId: "u01-2-gdb",
            badge: ["Kết nối ← 01.2", "Bridge ← 01.2"],
            title: ["Kiểm chứng bằng -fsanitize=undefined & assert", "Verify with -fsanitize=undefined & assert"],
            why: [
              "Quy trình build + UBSan + assert học ở Bài 01 là lớp bảo vệ bắt buộc để nghiệm thu các hàm chống tràn ở Bài 02.",
              "The build + UBSan + assert workflow from L01 is the mandatory verification gate for L02 overflow-safe functions."
            ]
          },
          {
            kind: "lesson",
            lessonId: "b02-bitwise",
            stepIndex: 0,
            badge: ["Bài tiếp → Bài 06", "Next → Lesson 06"],
            title: ["Bitwise: dịch bit >> 12 & thao tác thanh ghi", "Bitwise: >> 12 Shifts & Register Ops"],
            why: [
              "Bước tự nhiên tiếp theo sau khi vững kiểu dữ liệu: thao tác trực tiếp từng bit trên thanh ghi vi điều khiển.",
              "The natural next step after mastering data types: manipulating individual bits in MCU registers."
            ]
          }
        ]
      }
    ],
    items: [
      // === MCQ ===
      {
        id: "d2-mcq-portability",
        type: "mcq",
        difficulty: "core",
        points: 5,
        topic: ["Kiểu C chuẩn vs <stdint.h>", "Native C Types vs <stdint.h>"],
        reviewLink: { lessonId: "c-types-io", stepIndex: 1 },
        codeSnippet: "int count = 40000;\nlong timestamp_us;",
        prompt: [
          "Đoạn mã trên chạy tốt trên PC Ubuntu x86-64 (`int` 32-bit, `long` 64-bit). Khi chuyển sang MCU 16-bit (`int` 16-bit) và ARM Cortex-M (`long` 32-bit), chuyện gì xảy ra?",
          "The snippet works on x86-64 Linux (32-bit `int`, 64-bit `long`). What happens on a 16-bit MCU (16-bit `int`) and ARM Cortex-M (32-bit `long`)?"
        ],
        options: [
          ["Cả hai đều chạy y hệt vì chuẩn C cố định `int` = 32 bit, `long` = 64 bit", "Both behave identically because C fixes `int` = 32-bit and `long` = 64-bit"],
          ["`count = 40000` tràn `int` 16-bit (max `32767`); `timestamp_us` trên Cortex-M chỉ còn 32-bit (quay vòng sau ~35.8 phút) → đổi sang `uint16_t` và `uint64_t`", "`count = 40000` overflows 16-bit `int` (max `32767`); `timestamp_us` shrinks to 32-bit on Cortex-M (wraps in ~35.8 min) → use `uint16_t` and `uint64_t`"],
          ["Chỉ cần bật `-O2` để compiler tự mở rộng `int` lên 32-bit trên MCU 16-bit", "Just enable `-O2` so the compiler widens `int` to 32-bit on 16-bit MCUs"],
          ["`long` trên ARM Cortex-M là 16-bit nên không dùng được cho thời gian", "`long` on ARM Cortex-M is 16-bit so it cannot store timestamps"]
        ],
        correctIndex: 1,
        explain: [
          "Chuẩn C chỉ quy định độ rộng **tối thiểu** (`int` ≥ 16 bit, `long` ≥ 32 bit). Firmware nhúng phải dùng `<stdint.h>` (`uint16_t`, `uint32_t`, `uint64_t`) để độ rộng bit giống hệt nhau trên mọi chip.",
          "C only specifies **minimum** widths (`int` ≥ 16-bit, `long` ≥ 32-bit). Embedded firmware uses `<stdint.h>` (`uint16_t`, `uint32_t`, `uint64_t`) for exact, portable bit widths."
        ]
      },
      {
        id: "d2-mcq-physical-range",
        type: "mcq",
        difficulty: "core",
        points: 5,
        topic: ["Chọn kiểu từ miền vật lý", "Choosing Types from Physical Ranges"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 2 },
        prompt: [
          "Chọn bộ kiểu `<stdint.h>` **nhỏ nhất nhưng không bị tràn** cho: (1) ADC 10-bit `0..1023`, (2) nhiệt độ `0.01 °C` dải `-40.00..+125.00 °C`, (3) `tick_ms` chạy `1 kHz` > 1 ngày (`> 86,400,000 ms`), (4) offset `-100..+100`.",
          "Pick the **smallest non-overflowing** `<stdint.h>` types for: (1) 10-bit ADC `0..1023`, (2) `0.01 °C` temp `-40.00..+125.00 °C`, (3) `1 kHz` `tick_ms` > 1 day (`> 86,400,000 ms`), (4) offset `-100..+100`."
        ],
        options: [
          ["`uint8_t`, `int16_t`, `uint32_t`, `int8_t`", "`uint8_t`, `int16_t`, `uint32_t`, `int8_t`"],
          ["`uint16_t`, `int16_t`, `uint32_t`, `int8_t`", "`uint16_t`, `int16_t`, `uint32_t`, `int8_t`"],
          ["`uint16_t`, `uint16_t`, `uint16_t`, `uint8_t`", "`uint16_t`, `uint16_t`, `uint16_t`, `uint8_t`"],
          ["`uint16_t`, `int32_t`, `uint64_t`, `int16_t`", "`uint16_t`, `int32_t`, `uint64_t`, `int16_t`"]
        ],
        correctIndex: 1,
        explain: [
          "(1) `1023 > 255` → `uint16_t`; (2) `-4000..+12500` nằm gọn trong `int16_t` (`-32768..+32767`); (3) `86,400,000` vượt `uint16_t` (`65,535`) → `uint32_t` (chứa tới ~49.7 ngày); (4) `-100..+100` nằm gọn trong `int8_t` (`-128..+127`).",
          "(1) `1023 > 255` → `uint16_t`; (2) `-4000..+12500` fits `int16_t` (`-32768..+32767`); (3) `86.4M` exceeds `uint16_t` → `uint32_t` (~49.7 days); (4) `-100..+100` fits `int8_t` (`-128..+127`)."
        ]
      },
      {
        id: "d2-mcq-signed-ub",
        type: "mcq",
        difficulty: "classic",
        points: 5,
        topic: ["Tràn unsigned vs Tràn signed (UB)", "Unsigned Wrap vs Signed Overflow (UB)"],
        reviewLink: { lessonId: "c-operators-conversions", stepIndex: 2 },
        codeSnippet: "uint8_t u = 250U;\nu = (uint8_t)(u + 10U);\n\nint32_t s = INT32_MAX;\nif (s + 1 < s) { /* bat tran? */ }",
        prompt: [
          "Theo chuẩn C17, giá trị của `u` bằng bao nhiêu và vì sao **không được** viết `if (s + 1 < s)` để phát hiện tràn `int32_t`?",
          "Under C17, what is `u`, and why is `if (s + 1 < s)` **broken** for detecting `int32_t` overflow?"
        ],
        options: [
          ["`u = 255` (bão hòa), và `if (s + 1 < s)` luôn đúng khi tràn", "`u = 255` (saturates), and `if (s + 1 < s)` always catches overflow"],
          ["`u = 4` (modulo 256 hợp lệ); còn `s + 1` là **Undefined Behavior (UB)** nên compiler `-O2` có quyền giả định tràn có dấu không bao giờ xảy ra và **xóa luôn nhánh `if`**", "`u = 4` (well-defined mod 256); `s + 1` is **Undefined Behavior (UB)** so `-O2` may assume signed overflow never happens and **optimize away the `if` branch**"],
          ["Cả `u + 10U` và `s + 1` đều là UB trong C17", "Both `u + 10U` and `s + 1` are UB in C17"],
          ["`u = 4`, còn `s + 1` luôn quay vòng an toàn về `INT32_MIN` theo chuẩn C17", "`u = 4`, and `s + 1` is guaranteed by C17 to wrap to `INT32_MIN`"]
        ],
        correctIndex: 1,
        explain: [
          "Số nguyên không dấu (`unsigned`) quay vòng theo phép chia dư 2^N (`260 mod 256 = 4`). Ngược lại, tràn số có dấu là **UB**: trình biên dịch tối ưu được phép rút gọn `s + 1 < s` thành `false`! Muốn kiểm tra an toàn phải kiểm tra **trước khi cộng**: `if (s > INT32_MAX - 1)`.",
          "Unsigned arithmetic wraps modulo 2^N (`260 mod 256 = 4`). Signed overflow is **UB**: an optimizing compiler can fold `s + 1 < s` to `false`! Check **before** adding: `if (s > INT32_MAX - 1)`."
        ]
      },
      {
        id: "d2-mcq-tick-wrap",
        type: "mcq",
        difficulty: "classic",
        points: 5,
        topic: ["Kinh điển MCU: Quay vòng tick_ms 49.7 ngày", "Classic MCU Bug: 49.7-Day tick_ms Wrap"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 5 },
        codeSnippet: "uint32_t start   = 0xFFFFFFF8U;\nuint32_t timeout = 10U;\nuint32_t now     = 0xFFFFFFFCU; /* moi troi qua 4 ms */",
        prompt: [
          "Nếu lập trình viên viết `if (now >= start + timeout)`, điều kiện này trả về gì tại `now = 0xFFFFFFFCU` (mới qua `4 ms`)?",
          "If someone writes `if (now >= start + timeout)`, what does it evaluate to at `now = 0xFFFFFFFCU` (only `4 ms` elapsed)?"
        ],
        options: [
          ["`false` (đúng) vì mới trôi qua 4 ms chưa đủ 10 ms", "`false` (correct) because only 4 ms have elapsed"],
          ["`true` (**BÁO TIMEOUT SỚM!**) vì `start + timeout` bị quay vòng về `2U`, và `0xFFFFFFFCU >= 2U` là đúng", "`true` (**PREMATURE TIMEOUT!**) because `start + timeout` wraps to `2U`, and `0xFFFFFFFCU >= 2U` is true"],
          ["Lỗi biên dịch vì cộng hai `uint32_t` vượt `UINT32_MAX`", "Compile error because adding two `uint32_t` exceeds `UINT32_MAX`"],
          ["Treo vô hạn không bao giờ hết timeout", "Hangs forever and never times out"]
        ],
        correctIndex: 1,
        explain: [
          "`0xFFFFFFF8U + 10U` quay vòng về `0x00000002U` (`2`). So sánh `0xFFFFFFFCU >= 2U` cho `true` ngay lập tức dù mới qua 4 ms! Quy tắc vàng nhúng: **luôn lấy hiệu không dấu `(uint32_t)(now - start) >= timeout`**.",
          "`0xFFFFFFF8U + 10U` wraps to `2U`, so `0xFFFFFFFCU >= 2U` fires immediately after 4 ms! Golden embedded rule: **always compare unsigned difference `(uint32_t)(now - start) >= timeout`**."
        ]
      },
      {
        id: "d2-mcq-intermediate",
        type: "mcq",
        difficulty: "realworld",
        points: 5,
        topic: ["Bẫy giá trị trung gian trên MCU 16-bit", "Intermediate Overflow on 16-bit MCU"],
        reviewLink: { lessonId: "c-operators-conversions", stepIndex: 1 },
        codeSnippet: "uint16_t raw = 4095U;\nuint16_t kpa = (uint16_t)(raw * 2500U / 4095U);",
        prompt: [
          "Trên MCU có `int` **16-bit** (AVR/MSP430), biểu thức `raw * 2500U / 4095U` khi `raw = 4095` cho ra kết quả thế nào?",
          "On a **16-bit `int`** MCU (AVR/MSP430), what happens to `raw * 2500U / 4095U` when `raw = 4095`?"
        ],
        options: [
          ["Ra đúng `2500` vì kết quả cuối cùng nhỏ hơn `65535`", "Gives `2500` because the final result fits in `uint16_t`"],
          ["Tích trung gian `4095 * 2500 = 10,237,500` **tràn `unsigned int` 16-bit** (`65535`) trước khi chia, cho ra số rác (~`3`), phải ép `(uint32_t)raw * 2500U`", "Intermediate product `4095 * 2500 = 10,237,500` **overflows 16-bit `unsigned int`** (`65535`) before division, yielding garbage (~`3`); must cast `(uint32_t)raw * 2500U`"],
          ["Trình biên dịch tự chia `4095 / 4095` trước để tránh tràn", "The compiler cancels `4095 / 4095` first to avoid overflow"],
          ["Gây lỗi chia cho 0 lúc chạy", "Causes a runtime divide-by-zero"]
        ],
        correctIndex: 1,
        explain: [
          "C thực hiện phép nhân trước phép chia từ trái sang phải. Trên MCU 16-bit, `unsigned int` chỉ chứa tới `65535`, nên `10,237,500 mod 65536 = 14,188`, chia `4095` chỉ còn `3` thay vì `2500`! Luôn ép `(uint32_t)` cho **ít nhất một toán hạng trước khi nhân**.",
          "C evaluates left-to-right (`*` before `/`). On a 16-bit MCU, `10,237,500 mod 65536 = 14,188`, divided by `4095` gives `3` instead of `2500`! Always cast an operand to `uint32_t` **before multiplying**."
        ]
      },
      {
        id: "d2-mcq-float-trap",
        type: "mcq",
        difficulty: "classic",
        points: 5,
        topic: ["Bẫy float == & Fixed-point", "Float == Trap & Fixed-point"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 6 },
        prompt: [
          "Vì sao trên MCU không có FPU (như Cortex-M0/M3), firmware ưu tiên lưu `int16_t temp_x100` (fixed-point) thay cho `float`, và không bao giờ so sánh `float` bằng `==`?",
          "Why do FPU-less MCUs (Cortex-M0/M3) prefer `int16_t temp_x100` (fixed-point) over `float`, and never compare `float` with `==`?"
        ],
        options: [
          ["`float` phải mô phỏng bằng phần mềm (tốn Flash/chu kỳ CPU) và `0.1` không biểu diễn chính xác trong nhị phân IEEE-754 nên `0.1 + 0.2 != 0.3`; so sánh float phải dùng `fabsf(a - b) <= eps`", "`float` requires slow software emulation (bloats Flash/cycles) and `0.1` is non-exact in binary IEEE-754 so `0.1 + 0.2 != 0.3`; compare floats with `fabsf(a - b) <= eps`"],
          ["Ngôn ngữ C không hỗ trợ kiểu `float` trên vi điều khiển ARM", "C does not support `float` on ARM microcontrollers"],
          ["`int16_t` có dải số rộng hơn `float`", "`int16_t` has a wider dynamic range than `float`"],
          ["`float` luôn chiếm 16 byte trong SRAM", "`float` always occupies 16 bytes of SRAM"]
        ],
        correctIndex: 0,
        explain: [
          "`0.1` trong hệ nhị phân là phân số vô hạn tuần hoàn (giống `1/3` trong thập phân), dẫn đến sai số làm tròn tích lũy. `int16_t temp_x100` chỉ tốn 2 byte, tính toán trong 1–2 chu kỳ ALU và cho kết quả tất định 100%.",
          "`0.1` is a repeating fraction in binary (like `1/3` in decimal), causing rounding drift. `int16_t temp_x100` uses 2 bytes, runs in 1–2 ALU cycles, and is 100% deterministic."
        ]
      },
      {
        id: "d2-mcq-adc-const",
        type: "mcq",
        difficulty: "realworld",
        points: 5,
        topic: ["ADC 12-bit (/4095 vs >>12) & static const Flash", "12-bit ADC (/4095 vs >>12) & static const Flash"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 1 },
        prompt: [
          "Với `static const uint32_t VREF_MV = 3300U;` và ADC 12-bit (`raw = 4095`), nhận định nào **ĐÚNG**?",
          "With `static const uint32_t VREF_MV = 3300U;` and a 12-bit ADC (`raw = 4095`), which statement is **TRUE**?"
        ],
        options: [
          ["`static const` đặt hằng số vào Flash (`.rodata`), tiết kiệm SRAM và chống ghi nhầm; chia `4096` (`>> 12`) nhanh hơn trên MCU không có lệnh chia nhưng lệch tối đa ~`1 LSB` (~`0.8 mV` tại `3.3 V`) so với `/ 4095`", "`static const` places the constant in Flash (`.rodata`), saving SRAM and preventing accidental writes; `>> 12` (`/ 4096`) avoids division hardware but differs by at most ~`1 LSB` (~`0.8 mV` at `3.3 V`) vs `/ 4095`"],
          ["`static const` luôn nằm trên Stack để CPU đọc nhanh hơn", "`static const` always lives on the Stack for faster reads"],
          ["`/ 4095` và `>> 12` lệch nhau tới `330 mV` ở full-scale", "`/ 4095` and `>> 12` differ by `330 mV` at full-scale"],
          ["Không bao giờ được dùng `>> 12` trong ISR vì sai số quá lớn", "`>> 12` must never be used in an ISR because the error is huge"]
        ],
        correctIndex: 0,
        explain: [
          "Tại `raw = 4095`: `4095 * 3300 / 4095 = 3300 mV`, còn `(4095 * 3300) >> 12 = 3299 mV` — chênh `0.81 mV` (~1 LSB). Trong vòng lặp tốc độ cao/ISR không có bộ chia cứng, `>> 12` rất hiệu quả; khi cần full-scale hiển thị đúng `3300 mV`, dùng `/ 4095`.",
          "At `raw = 4095`: `/ 4095` yields `3300 mV` while `>> 12` yields `3299 mV` (~0.81 mV ≈ 1 LSB difference). Prefer `>> 12` in fast ISRs without hardware divider; prefer `/ 4095` when exact full-scale `3300 mV` matters."
        ]
      },

      // === SHORT ANSWER ===
      {
        id: "d2-short-tick-diff",
        type: "short",
        difficulty: "classic",
        points: 5,
        topic: ["Tính hiệu quay vòng uint32_t", "Computing Unsigned Wrap Difference"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 5 },
        prompt: [
          "Cho `uint32_t start = 0xFFFFFFF8U;` và `uint32_t now = 4U;`. Kết quả của biểu thức `(uint32_t)(now - start)` bằng bao nhiêu (số thập phân)?",
          "Given `uint32_t start = 0xFFFFFFF8U;` and `uint32_t now = 4U;`, what is the decimal value of `(uint32_t)(now - start)`?"
        ],
        placeholder: ["Nhập số nguyên...", "Enter integer..."],
        hint: [
          "Từ `0xFFFFFFF8` lên `0xFFFFFFFF` rồi quay về `0` là `8` bước, cộng thêm `4` bước tới `now = 4`.",
          "From `0xFFFFFFF8` through `0xFFFFFFFF` to `0` is `8` ticks, plus `4` more to reach `4`."
        ],
        sampleAnswer: "12",
        accept: ["12", "12u", "12 ms", "12ms"],
        explain: [
          "`0xFFFFFFFF - 0xFFFFFFF8 + 1 = 8` tick để quay về 0, cộng `4` tick nữa thành **`12`** (đã vượt `timeout = 10U`). Phép trừ modulo 2^32 tự động cho kết quả chính xác bất kể quay vòng!",
          "`8` ticks to wrap from `0xFFFFFFF8` to `0`, plus `4` ticks = **`12`** (exceeding `timeout = 10U`). Modulo-2^32 subtraction works seamlessly across rollover!"
        ]
      },
      {
        id: "d2-short-bms-sum",
        type: "short",
        difficulty: "realworld",
        points: 5,
        topic: ["Case-01 BMS: Cộng dồn 32 mẫu cell_mv", "Case-01 BMS: Summing 32 cell_mv Samples"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 2 },
        prompt: [
          "Trong bài toán `case-01 BMS`, mỗi mẫu `cell_mv` tối đa `4200 mV`. Khi cộng dồn `32` mẫu liên tiếp, tổng cực đại là bao nhiêu `mV`? (Nhập số nguyên, không cần dấu phẩy)",
          "In `case-01 BMS`, each `cell_mv` sample is up to `4200 mV`. What is the maximum sum of `32` consecutive samples in `mV`? (Integer only)"
        ],
        placeholder: ["Ví dụ: 134400", "e.g. 134400"],
        hint: [
          "Tính `32 × 4200`, rồi so sánh với `UINT16_MAX = 65535`.",
          "Compute `32 × 4200`, and compare against `UINT16_MAX = 65535`."
        ],
        sampleAnswer: "134400",
        accept: ["134400", "134,400", "134_400", "134400 mv", "134400mv"],
        explain: [
          "`32 × 4200 = 134,400 mV`, lớn hơn gấp đôi `UINT16_MAX` (`65,535`)! Nếu dùng `uint16_t sum` để cộng dồn sẽ bị tràn âm thầm về `3328`, gây tính sai điện áp cell pin cực kỳ nguy hiểm → bắt buộc dùng `uint32_t sum`.",
          "`32 × 4200 = 134,400 mV`, more than 2× `UINT16_MAX` (`65,535`)! A `uint16_t` accumulator silently wraps to `3328`, corrupting cell voltage readings → must use `uint32_t sum`."
        ]
      },
      {
        id: "d2-short-adc-samples",
        type: "short",
        difficulty: "realworld",
        points: 5,
        topic: ["Ngưỡng tràn uint16_t cho ADC 12-bit", "uint16_t Overflow Threshold for 12-bit ADC"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 2 },
        prompt: [
          "Mỗi mẫu ADC 12-bit tối đa `4095`. Một biến `uint16_t sum` (`max = 65535`) chứa tối đa được bao nhiêu mẫu liên tiếp mà **chưa tràn**? (Từ số mẫu kế tiếp trở lên sẽ tràn)",
          "Each 12-bit ADC sample is up to `4095`. What is the maximum number of samples a `uint16_t sum` (`max = 65535`) can accumulate **without overflowing**?"
        ],
        placeholder: ["Nhập số mẫu...", "Enter count..."],
        hint: [
          "Tính `floor(65535 / 4095)` — chú ý `16 × 4095 = 65520`!",
          "Compute `floor(65535 / 4095)` — notice `16 × 4095 = 65520`!"
        ],
        sampleAnswer: "16",
        accept: ["16", "16 mau", "16 mẫu", "16 samples"],
        explain: [
          "`16 × 4095 = 65,520 ≤ 65,535` (vừa khít, chỉ dư 15!), còn `17 × 4095 = 69,615 > 65,535` (tràn ngay!). Vì vậy khi trung bình `32` hay `64` mẫu ADC 12-bit phải đổi tổng sang `uint32_t`.",
          "`16 × 4095 = 65,520 ≤ 65,535` (only 15 to spare!), while `17 × 4095 = 69,615` overflows! Averaging 32 or 64 12-bit ADC samples requires a `uint32_t` accumulator."
        ]
      },
      {
        id: "d2-short-priu32",
        type: "short",
        difficulty: "core",
        points: 5,
        topic: ["In khả chuyển với <inttypes.h>", "Portable Printing with <inttypes.h>"],
        reviewLink: { lessonId: "c-types-io", stepIndex: 2 },
        prompt: [
          "Trên ARM Cortex-M, `uint32_t` có thể là `unsigned long` nên `printf(\"%u\", tick)` báo lỗi `-Wformat`. Gõ tên macro chuẩn trong `<inttypes.h>` dùng để in `uint32_t` dạng thập phân.",
          "On ARM Cortex-M, `uint32_t` may be `unsigned long`, making `printf(\"%u\", tick)` fail `-Wformat`. Type the `<inttypes.h>` macro for decimal `uint32_t`."
        ],
        placeholder: ["Ví dụ: PRI...", "e.g. PRI..."],
        hint: [
          "Bắt đầu bằng `PRI` + `u` (unsigned) + `32`.",
          "Starts with `PRI` + `u` (unsigned) + `32`."
        ],
        sampleAnswer: "PRIu32",
        matchMode: "code",
        accept: ["PRIu32"],
        explain: [
          "`PRIu32` (phân biệt hoa/thường: chữ `u` thường!) tự mở rộng thành `\"u\"` trên x86-64 và `\"lu\"` trên ARM Cortex-M, giúp `printf(\"tick=%\" PRIu32 \"\\n\", tick);` sạch `-Wformat` trên mọi kiến trúc.",
          "`PRIu32` (lowercase `u`!) expands to `\"u\"` on x86-64 and `\"lu\"` on ARM Cortex-M, keeping `printf(\"tick=%\" PRIu32 \"\\n\", tick);` warning-free everywhere."
        ]
      },

      // === CODE FILL-IN-THE-BLANKS (4 CLASSIC EMBEDDED FUNCTIONS) ===
      {
        id: "d2-code-avg4-adc",
        type: "code",
        difficulty: "classic",
        points: 10,
        topic: ["Bài 1: Trung bình làm tròn 4 mẫu ADC 12-bit", "Ex 1: Rounded 4-Sample 12-bit ADC Average"],
        reviewLink: { lessonId: "c-types-io", stepIndex: 4 },
        prompt: [
          "Hoàn thiện `avg4_u12` (Bài 1 `04_practice_exercises.md`): kẹp từng mẫu về `4095U`, cộng bằng kiểu chống tràn, và **làm tròn nửa lên** (`0.5 → 1`, ví dụ `7/4 → 2`, `2/4 → 1`).",
          "Complete `avg4_u12`: clamp each sample to `4095U`, sum in an overflow-safe type, and **round half up** (`0.5 → 1`, e.g. `7/4 → 2`, `2/4 → 1`)."
        ],
        codeLang: "submission.c — avg4_u12",
        template:
`static uint16_t clamp_u12(uint16_t v) {
    return (v > 4095U) ? {{0}} : v;
}

uint16_t avg4_u12(uint16_t a, uint16_t b, uint16_t c, uint16_t d) {
    {{1}} sum = (uint32_t)clamp_u12(a)
                + (uint32_t)clamp_u12(b)
                + (uint32_t)clamp_u12(c)
                + (uint32_t)clamp_u12(d);
    /* Lam tron den so nguyen gan nhat (nua lam tron len) */
    return (uint16_t)((sum + {{2}}) / 4U);
}`,
        blanks: [
          {
            width: 8,
            placeholder: "4095...",
            accept: ["4095U", "4095u", "4095"],
            canonical: "4095U"
          },
          {
            width: 10,
            placeholder: "kiểu...",
            accept: ["uint32_t", "uint16_t"],
            canonical: "uint32_t"
          },
          {
            width: 5,
            placeholder: "hệ số",
            accept: ["2U", "2u", "2"],
            canonical: "2U"
          }
        ],
        hint: [
          "Kẹp về `4095U`. Dùng `uint32_t` cho `sum` để an toàn tuyệt đối khi mở rộng. Chia cho `4` muốn làm tròn nửa lên thì cộng nửa mẫu số là `4 / 2 = 2U`.",
          "Clamp to `4095U`. Use `uint32_t` for `sum`. To round half-up when dividing by `4`, add half the divisor: `4 / 2 = 2U`."
        ],
        explain: [
          "Tổng cực đại 4 mẫu là `4 × 4095 = 16,380`, sau khi cộng `+ 2U` là `16,382`. Mẹo kinh điển làm tròn số nguyên không âm khi chia cho `D`: `(sum + D/2) / D` — với `D = 4`, cộng `2U` giúp dư `0, 1` làm tròn xuống và dư `2, 3` (`0.5, 0.75`) làm tròn lên!",
          "Max sum of 4 samples is `16,380` (`16,382` after `+ 2U`). Classic unsigned integer rounding by divisor `D`: `(sum + D/2) / D` — adding `2U` rounds remainders `2, 3` (`0.5, 0.75`) up!"
        ]
      },
      {
        id: "d2-code-c-to-f",
        type: "code",
        difficulty: "classic",
        points: 15,
        topic: ["Bài 2: Fixed-point °C×100 → °F×10 (cả số âm)", "Ex 2: Fixed-point °C×100 → °F×10 (Signed Rounding)"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 6 },
        prompt: [
          "Hoàn thiện `c_x100_to_f_x10` (Bài 2 `04_practice_exercises.md`) **không dùng `float`**, công thức `f_x10 = (9 × c_x100) / 50 + 320`, làm tròn **nửa ra xa 0** đúng cho **cả số dương lẫn số âm**.",
          "Complete `c_x100_to_f_x10` **without `float`**, using `f_x10 = (9 × c_x100) / 50 + 320`, **rounding half away from zero** for **both positive and negative** temperatures."
        ],
        codeLang: "submission.c — c_x100_to_f_x10",
        template:
`int16_t c_x100_to_f_x10(int16_t c_x100) {
    /* Ep sang int32_t truoc khi nhan 9 de khong tran int16_t */
    int32_t num = ({{0}})c_x100 * 9;
    /* Lam tron nua ra xa 0 khi chia 50: duong +25, am -25 */
    int32_t scaled = (num >= 0) ? (num + {{1}}) / 50
                                : (num - {{2}}) / 50;
    return (int16_t)(scaled + 320);
}`,
        blanks: [
          {
            width: 9,
            placeholder: "int...",
            accept: ["int32_t", "int64_t"],
            canonical: "int32_t"
          },
          {
            width: 4,
            placeholder: "??",
            accept: ["25"],
            canonical: "25"
          },
          {
            width: 4,
            placeholder: "??",
            accept: ["25"],
            canonical: "25"
          }
        ],
        hint: [
          "`c_x100 * 9` có thể đạt `±294,912` (vượt `int16_t` `32,767`) → ép `(int32_t)`. Chia `50`, nửa mẫu số là `25`: số dương `+ 25`, số âm `- 25`!",
          "`c_x100 * 9` reaches `±294,912` (overflows `int16_t`) → cast `(int32_t)`. Half of divisor `50` is `25`: `+ 25` for positive, `- 25` for negative!"
        ],
        explain: [
          "Trong C, phép chia số âm cắt cụt **về phía 0** (`-75 / 50 = -1`). Nếu lỡ cộng `+ 25` cho số âm (`(-75 + 25) / 50 = -1` thay vì `-2`) sẽ làm tròn sai hướng! Vì vậy số âm **bắt buộc trừ `25`** (`(-75 - 25) / 50 = -2`).",
          "C integer division truncates **toward zero**. Adding `+ 25` to a negative numerator rounds the wrong way (`(-75 + 25)/50 = -1` instead of `-2`). Subtract `25` for negative values (`(-75 - 25)/50 = -2`)."
        ]
      },
      {
        id: "d2-code-bms-uah",
        type: "code",
        difficulty: "classic",
        points: 15,
        topic: ["Bài 3: BMS µAh chống tràn int32_t (5A × 1 giờ)", "Ex 3: BMS µAh Without int32_t Overflow"],
        reviewLink: { lessonId: "b01-memory-types", stepIndex: 2 },
        prompt: [
          "Hoàn thiện `bms_charge_uah_step` (Bài 3 `04_practice_exercises.md`): tính `ΔQ (µAh) = (current_ma × dt_ms) / 3600` làm tròn nửa ra xa 0. Tại `5000 mA × 3,600,000 ms = 18,000,000,000` (vượt `INT32_MAX = 2.14e9`!), chọn kiểu trung gian không UB!",
          "Complete `bms_charge_uah_step`: compute `ΔQ (µAh) = (current_ma × dt_ms) / 3600` rounded half away from zero. At `5000 mA × 3,600,000 ms = 18,000,000,000` (exceeds `INT32_MAX`!), pick an overflow-free intermediate type!"
        ],
        codeLang: "submission.c — bms_charge_uah_step",
        template:
`int32_t bms_charge_uah_step(int16_t current_ma, uint32_t dt_ms) {
    if (current_ma > 5000)  current_ma = 5000;
    if (current_ma < -5000) current_ma = -5000;
    if (dt_ms > 3600000U)   dt_ms = 3600000U;

    /* Tich max = +/-18,000,000,000 -> tran int32_t! */
    {{0}} prod = ({{1}})current_ma * (int64_t)dt_ms;
    int64_t uah = (prod >= 0) ? (prod + {{2}}) / 3600
                              : (prod - 1800) / 3600;
    return (int32_t)uah;
}`,
        blanks: [
          {
            width: 9,
            placeholder: "int...",
            accept: ["int64_t"],
            canonical: "int64_t"
          },
          {
            width: 9,
            placeholder: "int...",
            accept: ["int64_t"],
            canonical: "int64_t"
          },
          {
            width: 6,
            placeholder: "nửa 3600",
            accept: ["1800", "1800LL", "1800ll"],
            canonical: "1800"
          }
        ],
        hint: [
          "`±18,000,000,000` lớn hơn `INT32_MAX` (`2,147,483,647`) và có dấu âm (xả pin) → dùng `int64_t`. Nửa của `3600` là `1800`.",
          "`±18,000,000,000` exceeds `INT32_MAX` (`2,147,483,647`) and can be negative (discharging) → use `int64_t`. Half of `3600` is `1800`."
        ],
        explain: [
          "Nếu tính bằng `int32_t`, ca biên `5000 mA × 3,600,000 ms` gây **Signed Integer Overflow (UB)** — lỗi cực kỳ tinh vi vì ở bước `100 ms` vẫn chạy đúng, chỉ nổ khi ghép chu kỳ dài! Ép `int64_t` giải quyết triệt để và đầu ra `±5,000,000 µAh` nằm gọn trong `int32_t`.",
          "With `int32_t`, `5000 mA × 3,600,000 ms` triggers **Signed Overflow (UB)** — insidious because short `100 ms` steps pass, only failing on long intervals! Casting to `int64_t` eliminates the UB while the final `±5,000,000 µAh` fits cleanly in `int32_t`."
        ]
      },
      {
        id: "d2-code-timeout-printf",
        type: "code",
        difficulty: "realworld",
        points: 10,
        topic: ["Kiểm tra timeout quay vòng & printf <inttypes.h>", "Wrap-Safe Timeout & Portable <inttypes.h> printf"],
        reviewLink: { lessonId: "c-types-io", stepIndex: 2 },
        prompt: [
          "Hoàn thiện hàm kiểm tra hết hạn `is_timed_out` an toàn khi `tick_ms` quay vòng 49.7 ngày, và sửa lệnh `printf` in `status = 0x0A` thành `0x0a` chuẩn khả chuyển C17.",
          "Complete wrap-safe `is_timed_out` for the 49.7-day `tick_ms` rollover, and fix the portable C17 `printf` so `status = 0x0A` prints as `0x0a`."
        ],
        codeLang: "portable_io.c (C17)",
        template:
`#include <inttypes.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>

bool is_timed_out(uint32_t start, uint32_t now, uint32_t timeout_ms) {
    return (uint32_t)({{0}}) >= timeout_ms;
}

void log_telemetry(uint32_t tick, int16_t temp_x100, uint8_t status) {
    printf("tick=%" {{1}} " temp=%" PRId16 " status=0x%02" {{2}} "\\n",
           tick, temp_x100, status);
}`,
        blanks: [
          {
            width: 14,
            placeholder: "now - ...",
            accept: ["now - start"],
            canonical: "now - start"
          },
          {
            width: 8,
            placeholder: "PRI...",
            accept: ["PRIu32"],
            canonical: "PRIu32"
          },
          {
            width: 8,
            placeholder: "PRI...",
            accept: ["PRIx8"],
            canonical: "PRIx8"
          }
        ],
        hint: [
          "Hiệu không dấu `now - start`. `uint32_t` dùng `PRIu32`; `uint8_t` in hex thường 2 chữ số (`0a`) dùng `%02\" PRIx8`.",
          "Unsigned difference `now - start`. `uint32_t` uses `PRIu32`; lowercase 2-digit hex `uint8_t` (`0a`) uses `%02\" PRIx8`."
        ],
        explain: [
          "`(uint32_t)(now - start) >= timeout_ms` đúng ở mọi thời điểm kể cả lúc bộ đếm 32-bit vượt `0xFFFFFFFF` về `0`. Còn `PRIu32` + `PRId16` + `%02\" PRIx8` đảm bảo biên dịch sạch `-Wformat -Werror` trên cả PC x86-64 lẫn STM32.",
          "`(uint32_t)(now - start) >= timeout_ms` stays exact across the 32-bit rollover. `PRIu32`, `PRId16`, and `%02\" PRIx8` keep `-Wformat -Werror` clean across x86-64 and STM32."
        ]
      },
      {
        id: "d2-mcq-bridge-ubsan",
        type: "mcq",
        difficulty: "classic",
        points: 10,
        topic: ["Kết nối Bài 01 ↔ Bài 02: UBSan + assert & Chứng minh biên", "Bridge L01 ↔ L02: UBSan + assert & Boundary Proof"],
        reviewLink: { lessonId: "c-toolchain-gdb-git", stepIndex: 2 },
        prompt: [
          "**Câu hỏi kết nối Bài 01 ↔ Bài 02:** Khi kiểm thử `bms_charge_uah_step` (Bài 02) bằng lệnh `-fsanitize=address,undefined` và `assert` (Bài 01), nếu bạn chỉ chạy các ca nhỏ (`100 ms`) mà **quên** ca biên `5000 mA × 3,600,000 ms`, UBSan có bắt được lỗi tràn `int32_t` không?",
          "**Bridge L01 ↔ L02:** When testing `bms_charge_uah_step` (L02) with `-fsanitize=address,undefined` and `assert` (L01), if you only run small `100 ms` cases and omit the `5000 mA × 3,600,000 ms` edge case, will UBSan catch an `int32_t` overflow bug?"
        ],
        options: [
          ["Có — UBSan tự phân tích tĩnh toàn bộ mọi giá trị có thể xảy ra trước khi chạy", "Yes — UBSan statically analyzes every possible input before running"],
          ["Không — UBSan chỉ bắt được UB ở **những nhánh và giá trị thực sự được chạy**, nên phải kết hợp **chứng minh biên trung gian bằng tay** + viết `assert` cho ca cực đại `5000 × 3600000` (và không bật `-DNDEBUG`)", "No — UBSan only catches UB on **executed paths/inputs**, so you must combine **manual intermediate-bound proofs** + `assert` on the extreme `5000 × 3600000` case (without `-DNDEBUG`)"],
          ["Có — miễn là bật thêm cờ `-g` thì UBSan kiểm tra mọi đầu vào `int16_t`", "Yes — adding `-g` makes UBSan exhaustively check all `int16_t` inputs"],
          ["Không cần kiểm tra vì trên x86-64 phép nhân `int32_t` tự nâng lên 64-bit", "No check needed because x86-64 auto-promotes `int32_t` multiplication to 64-bit"]
        ],
        correctIndex: 1,
        explain: [
          "Đây chính là lý do khung 6 bước (Bài 01) yêu cầu **chứng minh giá trị trung gian cực đại** (Bài 02) trước khi chạy Sanitizer: UBSan là công cụ kiểm tra động (runtime), chỉ báo lỗi khi chương trình thật sự chạm tới giá trị gây tràn!",
          "This is why the 6-step workflow (L01) requires **manual max-intermediate proof** (L02) alongside Sanitizers: UBSan is a runtime checker and only fires when an overflowing input is actually executed!"
        ]
      }
    ]
  }
];
