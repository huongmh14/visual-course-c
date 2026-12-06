const ref = (lessonId, stepIndex, vi, en) => ({
  lessonId,
  stepIndex,
  why: [vi, en]
});

export const COURSE_RELATED = {
  "intro-how-to-learn": [
    ref("c-toolchain-gdb-git", 1, "Bật bộ cờ biên dịch chặt ngay từ buổi học đầu tiên.", "Turn on strict GCC compiler flags from day one."),
    ref("b01-memory-types", 4, "Xem cơ chế tràn số uint8_t phía sau Bài toán #1 (pin xe điện).", "See uint8_t wraparound behind Case #1 (EV battery)."),
    ref("e-gpio-button", 1, "Xem thuật toán lọc chống dội nút nhấn phía sau Bài toán #2.", "Review the debouncing filter behind Case #2.")
  ],
  "c-toolchain-gdb-git": [
    ref("c-modular-makefile", 1, "Mở rộng 4 giai đoạn GCC sang dự án nhiều tệp .h/.c và Makefile.", "Extend the 4 GCC stages to multi-file .h/.c builds and Makefiles."),
    ref("c-ringbuf-pool-misra", 2, "Nâng cấp bộ cờ biên dịch lên mức phòng thủ kiểu MISRA.", "Upgrade compiler warnings to defensive MISRA-style flags."),
    ref("c-types-io", 0, "Áp dụng bộ cờ GCC và GDB ngay khi viết bài tập kiểu dữ liệu.", "Apply GCC flags and GDB right away on data-type exercises.")
  ],
  "c-types-io": [
    ref("c-toolchain-gdb-git", 1, "Ôn cờ -Wall -Werror giúp bắt lỗi sai đặc tả printf/scanf.", "Review -Wall -Werror for catching printf/scanf format bugs."),
    ref("b01-memory-types", 2, "Xem lý do chuẩn hóa độ rộng kiểu bằng <stdint.h> trên MCU.", "See why <stdint.h> fixed-width types matter on MCUs."),
    ref("c-operators-conversions", 0, "Học tiếp bẫy tự nâng kiểu và trộn số có dấu/không dấu.", "Continue to integer promotion and signed/unsigned mixing traps.")
  ],
  "c-operators-conversions": [
    ref("c-types-io", 3, "Ôn lại cách chọn kiểu đủ rộng cho tổng và tích trung gian.", "Review sizing types for intermediate sums and products."),
    ref("b01-memory-types", 4, "Xem bản chất quay vòng modulo khi số không dấu bị tràn.", "Revisit unsigned modulo wraparound in hardware."),
    ref("b05-volatile-storage", 2, "Ứng dụng phép trừ chống tràn Timer vào bài bật LED theo tick.", "Apply wrap-safe timer subtraction to non-blocking LED ticks.")
  ],
  "c-control-flow": [
    ref("c-toolchain-gdb-git", 2, "Dùng GDB breakpoint có điều kiện để soi vòng lặp lớn.", "Use GDB conditional breakpoints to inspect long loops."),
    ref("c-callbacks-fsm", 1, "Nâng cấp switch-case lên Máy trạng thái (FSM) và bảng điều phối.", "Upgrade switch-case into an enum FSM and dispatch table."),
    ref("e-gpio-button", 1, "Áp dụng điều kiện và đếm mẫu vào bài chống dội nút nhấn.", "Apply conditionals and counters to button debouncing.")
  ],
  "b01-memory-types": [
    ref("c-types-io", 0, "Ôn chọn kiểu từ miền giá trị và đo kích thước bằng sizeof.", "Review choosing types from value ranges and sizeof."),
    ref("b02-bitwise", 0, "Chuyển từ byte/hex sang thao tác từng bit trên thanh ghi.", "Move from bytes and hex to individual register bits."),
    ref("b04-struct-union", 1, "Cách tách và ghép từng byte để tránh lệch thứ tự byte khi gửi UART.", "Pack and unpack bytes safely to avoid endianness mismatches.")
  ],
  "b02-bitwise": [
    ref("b01-memory-types", 6, "Ôn lại thứ tự byte và cách biểu diễn nhị phân/hex trong RAM.", "Review byte order and binary/hex representation in RAM."),
    ref("c-operators-conversions", 0, "Ôn quy tắc tự nâng kiểu số nguyên khi dịch bit và đảo bit (~).", "Review integer promotions during shifts and bitwise NOT (~)."),
    ref("b05-volatile-storage", 1, "Kết hợp mặt nạ bit với con trỏ volatile khi ghi thanh ghi ngoại vi.", "Combine bit masks with volatile pointers on peripheral registers.")
  ],
  "c-modular-makefile": [
    ref("c-toolchain-gdb-git", 0, "Ôn 4 giai đoạn GCC (-E, -S, -c, -o) và lỗi undefined reference.", "Review the 4 GCC stages (-E, -S, -c, -o) and linker errors."),
    ref("b03-pointers-mmio", 1, "Ôn hợp đồng truyền mảng kèm độ dài vào hàm C.", "Review passing an array pointer together with its length."),
    ref("c-ringbuf-pool-misra", 0, "Áp dụng tổ chức module sạch cho hàng đợi vòng và bộ nhớ tĩnh.", "Apply modular structure to ring buffers and static pools.")
  ],
  "b03-pointers-mmio": [
    ref("b01-memory-types", 8, "Xem lại bản đồ địa chỉ Flash, SRAM và thanh ghi ngoại vi (MMIO).", "Revisit the Flash, SRAM, and peripheral (MMIO) address map."),
    ref("c-modular-makefile", 2, "Thực hành truyền mảng bộ đệm cảm biến kèm kích thước.", "Practice passing sensor sample buffers with explicit length."),
    ref("c-callbacks-fsm", 0, "Tìm hiểu 3 vị trí đặt const với con trỏ thanh ghi và callback.", "Learn the 3 const placements for register pointers and callbacks.")
  ],
  "b04-struct-union": [
    ref("b01-memory-types", 7, "Xem lại nguyên nhân lệch khung truyền đa byte trên UART/CAN.", "Review why multi-byte UART/CAN frames get misaligned."),
    ref("c-callbacks-fsm", 2, "Mở rộng sang union có nhãn (tagged union) và đọc byte bằng memcpy.", "Extend to tagged unions and safe byte reads with memcpy."),
    ref("e-serial-datasheet", 0, "Liên hệ khung gói byte trong C với dạng sóng UART/I2C/SPI thật.", "Connect byte packets in C to physical UART/I2C/SPI frames.")
  ],
  "c-callbacks-fsm": [
    ref("c-control-flow", 3, "Ôn lại nền tảng switch chọn hành vi theo trạng thái.", "Review basic switch-based state selection."),
    ref("b03-pointers-mmio", 0, "Ôn cơ chế truyền tham số và con trỏ trước khi viết callback.", "Review parameter passing and pointers before callbacks."),
    ref("b04-struct-union", 0, "Ôn struct làm ngữ cảnh (context) truyền vào hàm gọi lại.", "Review structs used as context objects for callbacks.")
  ],
  "b05-volatile-storage": [
    ref("b02-bitwise", 6, "Xem xung đột main/ngắt (race ISR) và ghi nguyên tử BSRR.", "Review main/ISR race conditions and atomic BSRR writes."),
    ref("c-operators-conversions", 2, "Ôn phép trừ chống tràn Timer khi tính thời gian đã trôi qua.", "Review wrap-safe timer subtraction for elapsed-time checks."),
    ref("c-ringbuf-pool-misra", 1, "Đọc biến chia sẻ đa byte an toàn không bị ngắt xen ngang.", "Read shared multi-byte values safely against interrupts.")
  ],
  "c-ringbuf-pool-misra": [
    ref("c-toolchain-gdb-git", 1, "Ôn bộ cờ GCC nền tảng trước khi siết thêm cờ kiểu MISRA.", "Review baseline GCC flags before adding MISRA-style checks."),
    ref("b05-volatile-storage", 1, "Ôn vai trò của volatile khi dữ liệu trao đổi giữa ISR và main.", "Review volatile for data shared between an ISR and main."),
    ref("c-modular-makefile", 1, "Tổ chức hàng đợi vòng và bộ lọc thành module độc lập dễ test.", "Structure ring buffers and filters into testable modules.")
  ],
  "e-power-rails-dmm": [
    ref("e-led-ohm", 0, "Ôn lại cách đo điện áp giữa hai điểm và định luật Ohm V = I·R.", "Review two-point voltage measurement and Ohm's law V = I·R."),
    ref("e-divider-adc", 0, "So sánh cầu phân áp lý tưởng với cầu phân áp có tải.", "Compare ideal voltage dividers with loaded dividers."),
    ref("e-serial-datasheet", 2, "Áp dụng kỹ năng đo DMM vào 6 bước kiểm tra nguội/nóng mạch mới.", "Apply DMM checks in the 6-step cold/hot board bring-up.")
  ],
  "e-led-ohm": [
    ref("e-power-rails-dmm", 2, "Xem quy tắc đo DMM an toàn và tránh cắm nhầm lỗ 10A.", "Review safe DMM probing and avoiding the 10A jack trap."),
    ref("e-pwm", 0, "Điều chỉnh độ sáng LED bằng PWM thay vì chỉ đổi điện trở.", "Control LED brightness with PWM instead of changing resistors."),
    ref("e-components-mosfet", 1, "Dùng MOSFET/BJT đóng cắt tải dòng lớn hơn giới hạn chân GPIO.", "Use a MOSFET or BJT when load current exceeds GPIO limits.")
  ],
  "e-components-mosfet": [
    ref("e-led-ohm", 1, "Ôn cách tính dòng qua điện trở hạn dòng và công suất tỏa nhiệt.", "Review current-limiting resistor sizing and power dissipation."),
    ref("e-power-rails-dmm", 0, "Ôn quản lý nguồn 3.3V/5V và ghép mức áp trước khi lái tải 12V.", "Review 3.3V/5V rails and level shifting before driving 12V loads."),
    ref("e-serial-datasheet", 1, "Đọc giới hạn dòng tối đa trên chân MCU trong datasheet.", "Check maximum per-pin and total MCU current in the datasheet.")
  ],
  "e-gpio-button": [
    ref("c-control-flow", 2, "Ôn vòng lặp và điều kiện để viết hàm chống dội nút nhấn.", "Review loops and conditions for writing button debouncing."),
    ref("e-led-ohm", 0, "Ôn mức áp HIGH/LOW khi nối nút nhấn kiểu active-low xuống GND.", "Review HIGH/LOW voltage levels for active-low buttons to GND."),
    ref("e-pwm", 2, "Kết hợp nút nhấn chống dội với ADC để bật/tắt điều khiển sáng LED.", "Combine a debounced button with ADC to toggle LED PWM.")
  ],
  "e-divider-adc": [
    ref("e-power-rails-dmm", 1, "Kiểm tra ảnh hưởng của điện trở tải lên cầu phân áp đo áp.", "Check how load impedance shifts a voltage divider's output."),
    ref("c-types-io", 0, "Chọn kiểu uint16_t phù hợp cho mã ADC 12-bit (0..4095).", "Pick uint16_t to hold 12-bit ADC codes (0..4095)."),
    ref("e-opamp-rc", 2, "Lọc nhiễu tín hiệu ADC cả ở phần cứng (RC) lẫn phần mềm.", "Filter ADC noise in both hardware (RC) and firmware.")
  ],
  "e-pwm": [
    ref("e-led-ohm", 1, "Ôn chọn điện trở nối tiếp bảo vệ LED khi cấp xung PWM.", "Review series resistor sizing for PWM-driven LEDs."),
    ref("e-divider-adc", 1, "Đổi mã ADC 0..4095 thành tỷ lệ duty cycle PWM.", "Map 0..4095 ADC codes into PWM duty cycle ticks."),
    ref("e-opamp-rc", 1, "Dùng mạch lọc RC làm mượt xung PWM thành điện áp DC phẳng.", "Smooth a PWM waveform into steady DC with an RC filter.")
  ],
  "e-opamp-rc": [
    ref("e-pwm", 0, "Ôn dạng xung PWM và chu kỳ trước khi thiết kế mạch lọc RC.", "Review PWM period and duty cycle before sizing an RC filter."),
    ref("e-divider-adc", 1, "Kết nối đầu ra Op-Amp/RC vào thang đo của ADC 12-bit.", "Match Op-Amp and RC outputs to the 12-bit ADC input range."),
    ref("c-modular-makefile", 2, "Cài đặt bộ lọc nhiễu cảm biến trong code C dạng module sạch.", "Implement the software sensor filter as a clean C module.")
  ],
  "e-serial-datasheet": [
    ref("b04-struct-union", 1, "Liên hệ bus UART/I2C/SPI với cách đóng gói byte trong C.", "Connect UART/I2C/SPI buses to byte-level packing in C."),
    ref("e-power-rails-dmm", 2, "Ôn lại kỹ thuật đo DMM nguội/nóng trước khi cấp nguồn cho board.", "Review cold/hot DMM checks before powering up a new board."),
    ref("e-components-mosfet", 0, "Kiểm tra tụ lọc 100nF và chân chịu 5V (FT/TT) khi bring-up mạch.", "Verify 100nF decoupling and 5V-tolerant pins during bring-up.")
  ]
};
