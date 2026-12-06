export function createToolchainLesson() {
  return {
    id: "c-toolchain-gdb-git",
    number: "01",
    title: "Công cụ C nhúng: GCC, GDB & Git",
    duration: "65 phút",
    level: "Nền tảng",
    subtitle:
      "Nắm 4 giai đoạn biên dịch GCC, bộ cờ bắt lỗi chặt, debug vòng lặp bằng GDB CLI và quy trình Git sạch cho dự án C nhúng.",
    locked: false,
    youllLearn: [
      "Bốn giai đoạn GCC: từ tệp .c thành chương trình chạy",
      "Bộ cờ biên dịch chặt & cách đọc lỗi file:line:col",
      "Debug từng bước với GDB CLI và breakpoint có điều kiện",
      "Quy trình Git sạch: git add cụ thể, restore, git mv & .gitignore"
    ],
    steps: [
      {
        id: "s1",
        badge: "CONCEPT",
        title: "Bốn giai đoạn GCC: từ tệp .c thành chương trình chạy",
        body:
          "Một lệnh ngắn `gcc app.c -o /tmp/app` thực chất chạy nối tiếp **4 công đoạn**: Tiền xử lý (`-E`, mở `#include` và `#define` ra `.i`), Biên dịch (`-S`, kiểm tra cú pháp/kiểu và sinh hợp ngữ `.s`), Hợp dịch (`-c`, dịch sang mã máy `.o` nhưng chưa biết địa chỉ hàm bên ngoài), và Liên kết (`-o`, Linker `ld` ghép các `.o` với thư viện `libc` thành tệp chạy). Lỗi `undefined reference` luôn xảy ra ở bước 4 (Link), không phải bước 3. Trên STM32, sau tệp `.elf` còn chạy thêm `objcopy` để tạo `.bin`/`.hex` nạp Flash.",
        codeLang: "WSL Ubuntu · tách riêng 4 giai đoạn GCC",
        code: `# 1. Tiền xử lý: mở #include, bung #define, xóa comment
gcc -E 02_debug_demo.c -o /tmp/demo.i

# 2. Biên dịch sang Assembly (.s)
gcc -S 02_debug_demo.c -o /tmp/demo.s

# 3. Hợp dịch ra tệp đối tượng (.o) - chưa nối thư viện
gcc -c 02_debug_demo.c -o /tmp/demo.o

# 4. Liên kết (.o + libc -> tệp thực thi)
gcc /tmp/demo.o -o /tmp/day01-demo`,
        callout: {
          type: "key-idea",
          label: "CẦN NHỚ",
          text: "Lỗi cú pháp và sai kiểu dừng ở bước 2 (-S/-c); lỗi thiếu thân hàm (undefined reference) luôn nổ ở bước 4 (Link). Khi nghi macro bung sai, dùng gcc -E để xem bản mở rộng thật."
        },
        diff: [
          { op: "+", text: "gcc -E giúp soi trực tiếp macro #define sau khi bung (ví dụ phát hiện thiếu ngoặc)." },
          { op: "+", text: "Dự án nhiều tệp dịch từng .c thành .o riêng rồi mới link lại thành tệp thực thi." }
        ],
        kpis: [
          { label: "Tiền xử lý", value: "gcc -E", sub: "Ra tệp .i", tone: "sky" },
          { label: "Biên dịch", value: "gcc -S", sub: "Ra hợp ngữ .s", tone: "lavender" },
          { label: "Hợp dịch", value: "gcc -c", sub: "Ra mã máy .o", tone: "sage" },
          { label: "Liên kết", value: "gcc -o", sub: "Ra /tmp/app", tone: "amber" }
        ],
        legend: [
          { label: "Tiền xử lý (-E)", color: "#84b4df" },
          { label: "Hợp ngữ (-S)", color: "#c7b8ea" },
          { label: "Tệp đối tượng (-c)", color: "#84be88" },
          { label: "Liên kết (-o)", color: "#f5d88b" }
        ],
        learnUnlock: [0],
        scene: {
          type: "flow",
          header: "4 giai đoạn biên dịch GCC",
          subheader: "app.c → .i → .s → .o → /tmp/app",
          nodes: [
            ["Tiền xử lý (-E)", "Mở #include, #define"],
            ["Biên dịch (-S)", "Kiểm tra kiểu → .s"],
            ["Hợp dịch (-c)", "Sinh mã máy .o"],
            ["Liên kết (-o)", "Nối .o + libc → app"]
          ]
        }
      },
      {
        id: "s2",
        badge: "CONCEPT",
        title: "Bộ cờ biên dịch chặt & cách đọc lỗi file:line:col",
        body:
          "Biên dịch trơn `gcc main.c` dễ để lọt bug ngầm (sai đặc tả `%d`/`%f`, biến che khuất tên, bỏ qua cảnh báo). Bộ cờ chuẩn của khóa học bật `-Wall -Wextra -Wpedantic -Werror -Wshadow -g` và **cấm `-DNDEBUG`** (vì `NDEBUG` xóa sạch mọi câu lệnh `assert`). Khi GCC in ra nhiều dòng lỗi theo khuôn `<tệp>:<dòng>:<cột>: <mức_độ>: <mô_tả> [-W...]`, luôn **sửa lỗi đầu tiên từ trên xuống** rồi biên dịch lại ngay — một dấu `;` thiếu ở dòng trên có thể kéo theo cả chục lỗi giả ở dưới.",
        codeLang: "WSL Ubuntu · bộ cờ chuẩn & mẫu chẩn đoán",
        code: `# Lệnh biên dịch chuẩn (output luôn đặt trong /tmp)
gcc -std=c17 -Wall -Wextra -Wpedantic -Werror -Wshadow -g demo.c -o /tmp/app

# Khuôn thông báo lỗi GCC:
# demo.c:14:5: error: 'totla' undeclared; did you mean 'total'?
#   14 |     totla = 10;
#      |     ^~~~~
# Quy tắc: sửa lỗi đầu tiên trước; dòng note: chỉ là gợi ý phụ.`,
        callout: {
          type: "watch-out",
          label: "LƯU Ý",
          text: "-Wall chưa bật hết mọi cảnh báo. -Werror ép bạn sửa sạch mọi warning; -Wpedantic chặn cú pháp ngoài chuẩn (như 0b1010); -Wshadow bắt biến cục bộ trùng tên che biến ngoài; -g nhúng tên biến và số dòng cho GDB."
        },
        diff: [
          { op: "+", text: "Bật -Werror để không bao giờ bỏ qua cảnh báo sai kiểu hay biến chưa dùng." },
          { op: "-", text: "Không thêm -DNDEBUG khi học và kiểm thử vì sẽ vô hiệu hóa toàn bộ assert()." }
        ],
        kpis: [
          { label: "Bắt cảnh báo", value: "-Wall -Wextra", sub: "Cảnh báo cốt lõi", tone: "sky" },
          { label: "Chuẩn & bóng", value: "-Wpedantic", sub: "Kèm -Wshadow", tone: "lavender" },
          { label: "Chặn lỗi sớm", value: "-Werror", sub: "Warning → Error", tone: "sage" },
          { label: "Ký hiệu GDB", value: "-g", sub: "Không dùng NDEBUG", tone: "amber" }
        ],
        legend: [
          { label: "Bật cảnh báo", color: "#84b4df" },
          { label: "Siết chuẩn ISO", color: "#c7b8ea" },
          { label: "Dừng khi có lỗi", color: "#84be88" },
          { label: "Hỗ trợ debug", color: "#f5d88b" }
        ],
        learnUnlock: [1],
        scene: {
          type: "flow",
          header: "Đọc lỗi GCC theo quy tắc từ trên xuống",
          subheader: "file:line:col → phân loại → sửa lỗi đầu tiên",
          nodes: [
            ["Cờ chặt", "-Wall -Werror -g"],
            ["Định vị", "file:line:col"],
            ["Phân loại", "error / [-W...]"],
            ["Sửa gốc", "Sửa lỗi đầu tiên"]
          ]
        }
      },
      {
        id: "s3",
        badge: "CONCEPT",
        title: "Debug từng bước với GDB CLI và breakpoint có điều kiện",
        body:
          "`printf` giúp xem nhanh giá trị, nhưng với vòng lặp chạy hàng trăm lần hoặc lỗi treo trong hàm con, `gdb` cho phép **đóng băng chương trình đúng thời điểm cần soi**. Thay vì bấm `next` thủ công 15 lần, hãy đặt **breakpoint có điều kiện** `break 02_debug_demo.c:71 if i == 15` rồi `run`. Phân biệt rõ `next` (`n`, bước qua lời gọi hàm) với `step` (`s`, nhảy vào trong thân hàm), dùng `print`/`display` để xem biến và `backtrace` (`bt`) để xem toàn bộ ngăn xếp lời gọi hàm ngược về `main`.",
        codeLang: "GDB CLI · phiên debug có điều kiện",
        code: `gcc -std=c17 -Wall -Wextra -Wpedantic -Werror -Wshadow -g 02_debug_demo.c -o /tmp/day01-demo
gdb -q /tmp/day01-demo

(gdb) break 02_debug_demo.c:71 if i == 15
(gdb) run
(gdb) print i
(gdb) step          # nhảy vào bên trong classify_tick(15)
(gdb) backtrace     # xem chuỗi gọi hàm: classify_tick -> run_tick_loop -> main
(gdb) continue      # chạy tiếp tới hết chương trình`,
        callout: {
          type: "key-idea",
          label: "CẦN NHỚ",
          text: "Trên STM32 thật bạn vẫn dùng đúng các lệnh break, next, step, print, bt qua arm-none-eabi-gdb nối ST-Link/OpenOCD. Làm chủ GDB trên WSL là nắm sẵn 90% kỹ năng debug phần cứng."
        },
        diff: [
          { op: "+", text: "next (n) bước qua hàm; step (s) đi sâu vào thân hàm; finish chạy nốt hàm hiện tại." },
          { op: "+", text: "display i tự động in lại giá trị i sau mỗi bước next/step; gỡ bằng undisplay." }
        ],
        kpis: [
          { label: "Dừng đúng lúc", value: "break ... if", sub: "Lọc theo điều kiện", tone: "sky" },
          { label: "Di chuyển", value: "next / step", sub: "Qua / vào hàm", tone: "lavender" },
          { label: "Soi biến", value: "print / display", sub: "Hỗ trợ p/x hex", tone: "sage" },
          { label: "Chuỗi gọi hàm", value: "backtrace", sub: "Ngăn xếp về main", tone: "amber" }
        ],
        legend: [
          { label: "Đặt điểm dừng", color: "#84b4df" },
          { label: "Bước từng dòng", color: "#c7b8ea" },
          { label: "Kiểm tra biến", color: "#84be88" },
          { label: "Ngăn xếp gọi hàm", color: "#f5d88b" }
        ],
        learnUnlock: [2],
        openQuestions: [
          {
            id: "toolchain-gdb-q1",
            scenario: "TÌNH HUỐNG DEBUG · VÒNG LẶP 1000 MẪU CẢM BIẾN",
            prompt:
              "Vòng lặp đọc cảm biến chạy từ `i = 1` đến `1000` và chỉ sai kết quả ở mẫu thứ `742` bên trong hàm `classify_tick(i)`. Bạn sẽ dùng lệnh `gdb` nào để dừng đúng tại `i == 742`, bước vào trong `classify_tick` và kiểm tra xem hàm nào đã gọi nó?",
            placeholder: "Viết chuỗi lệnh gdb: break ... -> run -> step -> bt...",
            hint: "Dùng conditional breakpoint `break <file>:<dòng> if i == 742` (hoặc `break classify_tick if tick == 742`), sau đó `run`, `step` và `backtrace`."
          }
        ],
        scene: {
          type: "flow",
          header: "Quy trình 4 bước debug với GDB CLI",
          subheader: "Build -g → break if → step & print → backtrace",
          nodes: [
            ["Build -g", "Nhúng tên biến/dòng"],
            ["Break có đ/k", "b :71 if i == 15"],
            ["Soi từng dòng", "n / s / print"],
            ["Chuỗi gọi hàm", "bt về tới main"]
          ]
        }
      },
      {
        id: "s4",
        badge: "CONCEPT",
        title: "Quy trình Git sạch: git add cụ thể, restore, git mv & .gitignore",
        body:
          "Luôn kiểm tra `git status` và `git diff` trước khi lưu, rồi dùng **`git add <tệp cụ thể>`** thay vì `git add -A` để không cuốn nhầm file biên dịch `.exe`/`.o`/`.elf` hay file log vào repo. Hoàn tác an toàn bằng `git restore <tệp>` (bỏ sửa ở Working Tree) hoặc `git restore --staged <tệp>` (gỡ khỏi Staging mà giữ nguyên file trên đĩa). Lưu ý bản chất: Git **không lưu thao tác đổi tên** mà tự nhận diện qua độ giống nội dung ≥ 50%; dùng `git mv` rồi commit riêng và xem lịch sử xuyên đổi tên bằng `git log --follow`. Cuối cùng, `.gitignore` chỉ chặn file chưa từng bị theo dõi — file đã lỡ commit phải gỡ bằng `git rm --cached`.",
        codeLang: "Git CLI · quy trình sạch cho dự án C / STM32",
        code: `# 1. Soi trạng thái & diff trước khi stage đích danh
git status
git diff
git add .gitignore sensor.c
git commit -m "Add sensor module and ignore build artifacts"

# 2. Đổi tên an toàn và xem lịch sử xuyên qua lần đổi tên
git mv sensor.c temp_sensor.c
git commit -m "Rename sensor.c to temp_sensor.c"
git log --oneline --follow -- temp_sensor.c

# 3. Nếu đã lỡ commit app.exe trước khi thêm vào .gitignore:
git rm --cached app.exe`,
        callout: {
          type: "watch-out",
          label: "LƯU Ý",
          text: "Thêm *.exe vào .gitignore không tự gỡ file .exe đã commit từ trước. Luôn biên dịch bài tập ra /tmp/... trên WSL và dùng git rm --cached nếu lỡ theo dõi file build."
        },
        diff: [
          { op: "+", text: "git restore --staged <tệp> chỉ bỏ stage, không làm mất đoạn code bạn vừa sửa." },
          { op: "-", text: "Tránh git add -A trong dự án C/STM32 vì dễ đẩy nhầm .o, .elf, .bin, .hex, build/." }
        ],
        kpis: [
          { label: "Kiểm tra", value: "status & diff", sub: "Soi trước khi add", tone: "sky" },
          { label: "Stage sạch", value: "git add <tệp>", sub: "Không dùng -A", tone: "lavender" },
          { label: "Đổi tên", value: "git mv", sub: "Xem bằng --follow", tone: "sage" },
          { label: "Chặn rác", value: ".gitignore", sub: "Gỡ cũ: rm --cached", tone: "amber" }
        ],
        legend: [
          { label: "Working Tree", color: "#84b4df" },
          { label: "Staging Area", color: "#c7b8ea" },
          { label: "Lịch sử Git", color: "#84be88" },
          { label: "Chặn file build", color: "#f5d88b" }
        ],
        learnUnlock: [3],
        openQuestions: [
          {
            id: "toolchain-git-q1",
            scenario: "TÌNH HUỐNG GIT · LỠ COMMIT FILE BUILD & ĐỔI TÊN",
            prompt:
              "1) Bạn đã lỡ `git add` và `git commit` tệp `firmware.elf`, sau đó mới thêm `*.elf` vào `.gitignore` nhưng `firmware.elf` vẫn còn trong repo. Bạn cần chạy lệnh nào để gỡ nó khỏi Git mà không xóa trên đĩa? 2) Sau khi đổi tên `sensor.c` thành `temp_sensor.c`, cần cờ nào cho `git log` để thấy các commit cũ?",
            placeholder: "Ghi 2 lệnh Git cần dùng và giải thích ngắn gọn...",
            hint: "Dùng `git rm --cached firmware.elf` rồi commit lại; xem lịch sử xuyên đổi tên bằng `git log --oneline --follow -- temp_sensor.c`."
          }
        ],
        scene: {
          type: "flow",
          header: "Luồng Git sạch cho mã nguồn nhúng",
          subheader: "Working Tree → Staging → Commit → Lịch sử rõ ràng",
          nodes: [
            ["Soi thay đổi", "git status / diff"],
            ["Stage đích danh", "git add <tệp>"],
            ["Lưu ảnh chụp", "git commit -m"],
            ["Tra lịch sử", "git log --follow"]
          ]
        }
      },
      {
        id: "s5",
        badge: "LAB",
        title: "Thực hành tổng hợp · Phá lỗi GCC, soi GDB & lập kho Git sạch",
        body:
          "Mở terminal **Ubuntu (WSL)** và hoàn thành trọn bộ 3 bài thực hành của Bài 01 mà không làm bẩn thư mục khóa học: (1) Tạo `/tmp/err_lab.c`, cố tình tạo lần lượt 3 lỗi (thiếu `;`, biến chưa khai báo, sai định dạng `printf(\"%d\", 3.5)`) để đọc đúng `file:line:col` và cờ `[-W...]`, rồi sửa sạch 0 lỗi với `-Werror`; (2) Biên dịch `02_debug_demo.c` (hoặc `submission.c` của bạn) ra `/tmp/day01-demo`, đặt breakpoint `i == 15`, chạy `step` + `bt`; (3) Tạo kho thử `/tmp/git-lab` có `.gitignore`, thử `git restore`, `git mv` và so sánh `git log` có/không `--follow`.",
        codeLang: "WSL Ubuntu · chuỗi lệnh thực hành Bài 01",
        code: `# 1. Biên dịch & chạy file mẫu 02_debug_demo.c ra /tmp
cd "/mnt/d/Study/Embeded Rikkeisoft/c-nhung/01-git-github-debug"
gcc -std=c17 -Wall -Wextra -Wpedantic -Werror -Wshadow -g 02_debug_demo.c -o /tmp/day01-demo
/tmp/day01-demo

# 2. Mở GDB kiểm chứng conditional breakpoint & backtrace
gdb -q /tmp/day01-demo
# (gdb) b 02_debug_demo.c:71 if i == 15  ->  r  ->  p i  ->  s  ->  bt  ->  c

# 3. Thực hành Git sạch trong kho nháp riêng
mkdir -p /tmp/git-lab && cd /tmp/git-lab && git init`,
        callout: {
          type: "key-idea",
          label: "THỰC HÀNH",
          text: "Mọi bài thí nghiệm lỗi và file nhị phân đều nằm trong /tmp/. Khi làm submission.c, nhớ chạy thêm cờ -fsanitize=address,undefined để kiểm tra an toàn bộ nhớ."
        },
        diff: [
          { op: "+", text: "Bài 1: Kích hoạt đủ 3 lỗi trên /tmp/err_lab.c, ghi lại file:line:col rồi sửa sạch -Werror." },
          { op: "+", text: "Bài 2: Trong GDB thấy đủ 3 khung stack (tick_classify -> run_fizzbuzz_sim -> main)." },
          { op: "+", text: "Bài 3: Chứng minh .gitignore bỏ qua sensor.o và app.out, đồng thời thấy lịch sử qua git log --follow." }
        ],
        kpis: [
          { label: "Bài 1 · GCC", value: "3 ca lỗi", sub: "/tmp/err_lab.c", tone: "sky" },
          { label: "Bài 2 · GDB", value: "3 frame bt", sub: "break if i == 15", tone: "lavender" },
          { label: "Bài 3 · Git", value: "3 commit", sub: "/tmp/git-lab", tone: "sage" }
        ],
        legend: [
          { label: "Đọc lỗi GCC", color: "#84b4df" },
          { label: "Soi stack GDB", color: "#c7b8ea" },
          { label: "Kho Git sạch", color: "#84be88" }
        ],
        learnUnlock: [],
        quiz: [
          {
            prompt: "Bạn biên dịch riêng từng tệp .c thành .o thành công, nhưng khi ghép lại thì báo `undefined reference to 'sensor_read'`. Lỗi này xảy ra ở giai đoạn nào của GCC?",
            options: [
              "Giai đoạn 1 — Tiền xử lý (-E)",
              "Giai đoạn 3 — Hợp dịch (-c)",
              "Giai đoạn 4 — Liên kết (Link / -o)"
            ],
            correctIndex: 2,
            explain: "Ở bước -c trình biên dịch chỉ ghi chú cần gọi sensor_read; tới bước 4 Linker (ld) mới ghép các tệp .o và tìm địa chỉ thật của hàm nên báo undefined reference."
          },
          {
            prompt: "Trong GDB, con trỏ đang đứng ở dòng gọi hàm `classify_tick(i)`. Bạn muốn nhảy vào bên trong thân hàm này để soi từng dòng lệnh, bạn gõ lệnh nào?",
            options: [
              "next (n)",
              "step (s)",
              "finish"
            ],
            correctIndex: 1,
            explain: "step (s) nhảy vào bên trong thân hàm được gọi; next (n) bước qua toàn bộ lời gọi hàm; finish chạy nốt hàm hiện tại để quay về hàm gọi."
          },
          {
            prompt: "Bạn đã lỡ `git add` tệp `demo.c` nhưng chưa `git commit`. Muốn gỡ `demo.c` khỏi Staging Area mà vẫn giữ nguyên các dòng code vừa sửa trên đĩa, bạn chạy lệnh nào?",
            options: [
              "git restore --staged demo.c",
              "git restore demo.c",
              "git add -A"
            ],
            correctIndex: 0,
            explain: "git restore --staged chỉ gỡ tệp khỏi Staging Area và giữ nguyên nội dung trong Working Tree; còn git restore demo.c sẽ xóa mất các thay đổi chưa lưu."
          }
        ],
        scene: {
          type: "flow",
          header: "Chu trình thực hành Bài 01 trên Ubuntu WSL",
          subheader: "Phá lỗi GCC → Soi GDB → Quản lý Git sạch",
          nodes: [
            ["Bài 1 · GCC", "/tmp/err_lab.c"],
            ["Bài 2 · GDB", "b :71 if i == 15"],
            ["Bài 3 · Git", "/tmp/git-lab"]
          ]
        }
      }
    ]
  };
}
