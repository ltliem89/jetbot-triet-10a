import { ComponentId, JetbotComponentInfo, ReferencePhoto, ArenaObstacle } from '../types/jetbot';

export const JETBOT_COMPONENTS: Record<ComponentId, JetbotComponentInfo> = {
  chassis: {
    id: 'chassis',
    vietnameseName: 'Khung gầm hợp kim nhôm xanh lá',
    englishName: 'Anodized Aluminum Round Chassis',
    category: 'Cơ khí & Khung',
    shortLabel: 'Khung gầm nhôm',
    functionDesc:
      'Đóng vai trò khung xương chính nâng đỡ toàn bộ hệ thống bo mạch, động cơ, pin, camera và tháp radar 360°, đồng thời bảo vệ linh kiện bên trong khỏi va chạm nhẹ.',
    workingPrinciple:
      'Tấm hợp kim nhôm cắt CNC hình tròn có hai rãnh khoét đối xứng cho bánh xe chủ động, cùng hệ lỗ ren chuẩn M3 để bắt cọc đồng xếp tầng và hai cụm bánh xoay gầm.',
    aiRole:
      'Giữ ổn định hình học cứng vững cho camera và RPLIDAR, đảm bảo các phép hiệu chuẩn tọa độ (TF transform) giữa cảm biến và trục bánh xe luôn chính xác.',
    systemPosition: 'Tầng đáy trung tâm (độ cao ~4.5 cm tính từ mặt sàn), liên kết trực tiếp với động cơ và bánh xoay.',
    relations: [
      'Gắn trực tiếp 2 động cơ DC giảm tốc ở mặt dưới',
      'Nâng đỡ 2 bánh xoay đa hướng ở mũi trước và đuôi sau',
      'Bắt giá nhôm chữ L giữ cụm Camera phía trước',
      'Liên kết với bo mạch mở rộng qua 4 cọc đồng M3 và giữ 2 đế anten SMA',
    ],
    realWorldApps: [
      'Khung robot tự hành trong phòng thí nghiệm STEM & đại học',
      'Nền tảng robot giao hàng cỡ nhỏ trong hành lang văn phòng',
    ],
    specs: [
      { label: 'Vật liệu', value: 'Hợp kim nhôm Anodized xanh lá' },
      { label: 'Hình dạng', value: 'Đĩa tròn 2 rãnh bánh đối xứng' },
      { label: 'Chuẩn lắp đặt', value: 'Lỗ ren M3 & khe đi dây cáp' },
      { label: 'Tải trọng khung', value: 'Hỗ trợ đa tầng ~2.5 kg' },
    ],
    explodeVector: [0, 0, 0],
    explodeRange: [0, 1],
    anchorLocal: [0, 0.38, 0.45],
    focusOffset: [2.2, 1.5, 2.2],
  },

  wheel_left: {
    id: 'wheel_left',
    vietnameseName: 'Bánh xe trái (Mâm tuabin xanh & Lốp gai)',
    englishName: 'Left Drive Wheel (12-Spoke Blue Rim)',
    category: 'Truyền động & Nguồn',
    shortLabel: 'Bánh xe trái',
    functionDesc:
      'Chuyển hóa mô-men xoắn từ động cơ DC trái thành lực đẩy ma sát tiếp xúc với mặt sàn, giúp robot tiến, lùi và rẽ hướng.',
    workingPrinciple:
      'Mâm nhựa/hợp kim 12 cánh tuabin màu xanh dương ánh kim gắn cứng vào trục lục giác đồng thau của động cơ trái; vòng lốp cao su có các khối gai sâu tăng độ bám.',
    aiRole:
      'Chấp hành trực tiếp lệnh vận tốc bánh trái (v_L) từ mô hình động học vi sai (Differential Drive) do thuật toán điều khiển hoặc bám đường tính toán.',
    systemPosition: 'Bên trái khung gầm, nằm gọn trong rãnh khoét trái.',
    relations: [
      'Lắp đồng trục vào khớp nối lục giác đồng của Động cơ trái',
      'Phối hợp với Bánh xe phải để tạo chuyển động quay tại chỗ hoặc đi vòng cung',
    ],
    realWorldApps: [
      'Di chuyển ổn định trên sàn phòng lab, gạch men, thảm mỏng',
      'Thực nghiệm điều khiển PID vận tốc hai bánh độc lập',
    ],
    specs: [
      { label: 'Đường kính ngoài', value: '~65 mm (mô phỏng chuẩn JetBot)' },
      { label: 'Kiểu mâm', value: '12 nan hoa tuabin xanh dương ánh kim' },
      { label: 'Vật liệu lốp', value: 'Cao su gai khối chống trượt' },
      { label: 'Khớp trục', value: 'Lục giác đồng thau cố định vít chí' },
    ],
    explodeVector: [-1.15, 0, 0],
    explodeRange: [0.05, 0.45],
    anchorLocal: [0.92, 0.34, 0],
    focusOffset: [2.1, 0.85, 1.3],
  },

  wheel_right: {
    id: 'wheel_right',
    vietnameseName: 'Bánh xe phải (Mâm tuabin xanh & Lốp gai)',
    englishName: 'Right Drive Wheel (12-Spoke Blue Rim)',
    category: 'Truyền động & Nguồn',
    shortLabel: 'Bánh xe phải',
    functionDesc:
      'Bánh xe chủ động bên phải tạo lực kéo độc lập với bánh trái theo cơ cấu vi sai, cho phép robot xoay linh hoạt bán kính hẹp.',
    workingPrinciple:
      'Nhận chuyển động quay từ trục động cơ giảm tốc phải thông qua khớp nối đồng thau; tốc độ quay khác biệt giữa hai bánh tạo ra vận tốc góc quay thân xe.',
    aiRole:
      'Thực thi lệnh vận tốc bánh phải (v_R) từ bộ điều khiển quỹ đạo bám đường hoặc vòng lặp tránh vật cản thời gian thực.',
    systemPosition: 'Bên phải khung gầm, nằm gọn trong rãnh khoét phải.',
    relations: [
      'Nối cơ khí với Động cơ giảm tốc phải qua khớp đồng',
      'Đối xứng với Bánh xe trái tạo cặp truyền động vi sai',
    ],
    realWorldApps: [
      'Robot dẫn đường tự động trong không gian hẹp',
      'Thử nghiệm thuật toán điều khiển quỹ đạo Pure Pursuit',
    ],
    specs: [
      { label: 'Đường kính ngoài', value: '~65 mm (mô phỏng chuẩn JetBot)' },
      { label: 'Kiểu mâm', value: '12 nan hoa tuabin xanh dương ánh kim' },
      { label: 'Vật liệu lốp', value: 'Cao su gai địa hình độ bám cao' },
      { label: 'Điều khiển', value: 'Độc lập qua mạch điều khiển PWM' },
    ],
    explodeVector: [1.15, 0, 0],
    explodeRange: [0.05, 0.45],
    anchorLocal: [-0.92, 0.34, 0],
    focusOffset: [-2.1, 0.85, 1.3],
  },

  motor_left: {
    id: 'motor_left',
    vietnameseName: 'Động cơ DC giảm tốc trái & Khớp nối đồng',
    englishName: 'Left Geared DC Motor & Brass Coupler',
    category: 'Truyền động & Nguồn',
    shortLabel: 'Động cơ trái',
    functionDesc:
      'Tạo lực quay mô-men xoắn lớn ở dải tốc độ phù hợp cho bánh xe trái nhờ hộp giảm tốc bánh răng kim loại tích hợp.',
    workingPrinciple:
      'Nhận tín hiệu điều chế độ rộng xung (PWM) từ mạch mở rộng qua giắc cắm JST 6 chân (gồm 2 dây nguồn động cơ và dây encoder đo tốc độ nếu hỗ trợ).',
    aiRole:
      'Cung cấp lực truyền động cơ học chính xác theo tín hiệu điều khiển từ bộ xử lý AI; giúp robot bám sát vận tốc mục tiêu.',
    systemPosition: 'Gắn dưới mặt đáy bên trái khung gầm, hướng trục ra rãnh bánh trái.',
    relations: [
      'Cố định bằng mặt bích xanh lá và ốc vít vào gầm khung',
      'Nối dây tín hiệu lên Bo mạch mở rộng qua khe hở trên chassis',
      'Truyền lực ra Bánh xe trái qua khớp nối trục đồng thau',
    ],
    realWorldApps: [
      'Hệ truyền động robot vi sai 2 bánh trong công nghiệp nhẹ',
      'Robot giáo dục thực hành điều khiển vòng kín encoder',
    ],
    specs: [
      { label: 'Điện áp định mức', value: '12V DC (qua mạch cầu H)' },
      { label: 'Vỏ động cơ', value: 'Thép trụ mạ kẽm bạc' },
      { label: 'Khớp trục', value: 'Khớp nối lục giác bằng đồng thau' },
      { label: 'Đầu nối', value: 'Giắc trắng JST đi dây qua khe khung' },
    ],
    explodeVector: [-0.55, -0.75, 0],
    explodeRange: [0.15, 0.65],
    anchorLocal: [0.45, 0.25, 0],
    focusOffset: [1.6, -0.5, 1.7],
  },

  motor_right: {
    id: 'motor_right',
    vietnameseName: 'Động cơ DC giảm tốc phải & Khớp nối đồng',
    englishName: 'Right Geared DC Motor & Brass Coupler',
    category: 'Truyền động & Nguồn',
    shortLabel: 'Động cơ phải',
    functionDesc:
      'Sinh công cơ học dẫn động bánh xe phải với tỷ số truyền giảm tốc giúp robot leo dốc nhẹ và tăng tốc mượt mà.',
    workingPrinciple:
      'Dòng điện DC đảo chiều qua mạch cầu H cho phép động cơ quay thuận hoặc nghịch, kết hợp điều chế PWM để điều chỉnh tốc độ quay từng mức nhỏ.',
    aiRole:
      'Thực thi lệnh lái bên phải từ mô hình AI hoặc bộ lập kế hoạch A*, đảm bảo góc rẽ của robot đạt độ chính xác cao.',
    systemPosition: 'Gắn dưới mặt đáy bên phải khung gầm, hướng trục ra rãnh bánh phải.',
    relations: [
      'Bắt vít chắc chắn lên mặt dưới khung gầm',
      'Kết nối dây cấp nguồn & cảm biến lên Bo mạch mở rộng',
      'Dẫn động trực tiếp Bánh xe phải qua khớp đồng',
    ],
    realWorldApps: [
      'Cơ cấu dẫn động vi sai chính xác cho xe tự hành mini',
      'Hệ thống điều khiển vòng kín bám làn đường',
    ],
    specs: [
      { label: 'Điện áp định mức', value: '12V DC (mô phỏng)' },
      { label: 'Hộp số', value: 'Giảm tốc kim loại đồng trục' },
      { label: 'Truyền lực', value: 'Trục thép + khớp nối đồng thau' },
      { label: 'Cáp kết nối', value: 'Dây tín hiệu bọc gen co nhiệt' },
    ],
    explodeVector: [0.55, -0.75, 0],
    explodeRange: [0.15, 0.65],
    anchorLocal: [-0.45, 0.25, 0],
    focusOffset: [-1.6, -0.5, 1.7],
  },

  casters: {
    id: 'casters',
    vietnameseName: 'Hệ thống 2 bánh xoay đa hướng trước & sau',
    englishName: 'Dual 360° Swivel Caster Wheels (Front & Rear)',
    category: 'Cơ khí & Khung',
    shortLabel: '2 Bánh bi xoay',
    functionDesc:
      'Giữ thăng bằng 4 điểm cho thân robot theo trục dọc trước–sau, giảm ma sát trượt và cho phép robot xoay tại chỗ tự do 360°.',
    workingPrinciple:
      'Càng thép dập mạ Crom gắn ổ bi xoay tự lựa hướng theo vectơ chuyển động của hai bánh chủ động; bánh lăn cao su xám chịu tải đứng và lăn êm.',
    aiRole:
      'Ngăn thân xe bị chúi mũi khi phanh gấp hoặc ngả về sau khi tăng tốc đột ngột, giữ camera và radar luôn song song với mặt sàn.',
    systemPosition: 'Lắp ở mặt dưới gầm tại hai đầu trước (dưới camera) và sau (dưới bo mạch).',
    relations: [
      'Bắt 4 bu-lông qua mặt dưới khung gầm xanh lá',
      'Chia sẻ tải trọng tĩnh cùng hai bánh xe chủ động ở giữa',
    ],
    realWorldApps: [
      'Xe đẩy tự hành AGV cân bằng 4 điểm tiếp xúc',
      'Robot dọn dẹp và tuần tra trong nhà',
    ],
    specs: [
      { label: 'Số lượng', value: '2 cụm (1 mũi trước + 1 đuôi sau)' },
      { label: 'Càng đỡ', value: 'Thép dập mạ Crom sáng bóng' },
      { label: 'Góc xoay', value: '360° tự lựa hướng liên tục' },
      { label: 'Lắp đặt', value: 'Đế vuông 4 vít M3 dưới gầm xe' },
    ],
    explodeVector: [0, -0.65, 0],
    explodeRange: [0.05, 0.45],
    anchorLocal: [0, 0.14, 0.76],
    focusOffset: [1.5, -0.35, 1.8],
  },

  battery: {
    id: 'battery',
    vietnameseName: 'Khối pin 3S Li-ion 18650 (12.6V)',
    englishName: '3S 18650 Li-ion Battery Pack',
    category: 'Truyền động & Nguồn',
    shortLabel: 'Khối pin 18650',
    functionDesc:
      'Cung cấp nguồn năng lượng DC độc lập cho toàn bộ máy tính nhúng Jetson Nano, mạch mở rộng động cơ và tháp quét laser RPLIDAR.',
    workingPrinciple:
      'Gồm 3 cell pin Li-ion 18650 mắc nối tiếp (3S ~ 11.1V danh định, 12.6V sạc đầy) đặt trong khay nhựa đen, xuất nguồn qua dây cân bằng/nguồn cắm vào mạch sạc bảo vệ trên HAT.',
    aiRole:
      'Duy trì điện áp ổn định giúp GPU Jetson chạy suy luận AI không bị sụt áp hay tắt nguồn đột ngột khi động cơ tăng tải.',
    systemPosition: 'Khoang giữa khung gầm xanh lá và bo mạch mở rộng Waveshare.',
    relations: [
      'Nằm giữa khung gầm và tầng bo mạch mở rộng',
      'Cấp nguồn chính vào bo mạch mở rộng qua đầu nối trắng 4 chân',
    ],
    realWorldApps: [
      'Nguồn di động mật độ năng lượng cao cho robot tự hành',
      'Hệ thống UPS tích hợp mạch cân bằng cell (BMS)',
    ],
    specs: [
      { label: 'Cấu hình cell', value: '3 cell 18650 nối tiếp (3S)' },
      { label: 'Dải điện áp', value: '9.6V – 12.6V (mô phỏng)' },
      { label: 'Đầu nối', value: 'Giắc trắng XH/JST cắm trực tiếp HAT' },
      { label: 'Vị trí thực tế', value: 'Xác nhận rõ từ ảnh gầm sau robot' },
    ],
    isSimulatedNote: 'Các thông số điện áp hiển thị trên HUD được mô phỏng theo mức tải động cơ.',
    explodeVector: [0, 0.38, -0.45],
    explodeRange: [0.25, 0.7],
    anchorLocal: [0, 0.49, -0.05],
    focusOffset: [1.6, 0.9, -1.8],
  },

  expansion_board: {
    id: 'expansion_board',
    vietnameseName: 'Bo mạch mở rộng Waveshare JetBot HAT',
    englishName: 'Waveshare JetBot Expansion & Power HAT',
    category: 'Điện toán & Điều khiển',
    shortLabel: 'Bo mạch mở rộng',
    functionDesc:
      'Mạch tích hợp quản lý nguồn 12.6V→5V, mạch bảo vệ pin, chip điều khiển động cơ PWM, công tắc nguồn, giắc sạc DC và màn hình mini OLED hiển thị trạng thái.',
    workingPrinciple:
      'Nhận lệnh I2C từ Jetson Nano để điều khiển driver động cơ và xuất thông tin IP/pin lên màn hình OLED; đồng thời hạ áp ổn định 5V/4A nuôi Jetson Nano và RPLIDAR.',
    aiRole:
      'Là cầu nối giữa thế giới phần mềm AI (tính toán góc lái) và phần cứng chấp hành (cấp dòng điện cho 2 động cơ DC).',
    systemPosition: 'Tầng thứ 2 phía trên khung gầm và khối pin, nâng bởi 4 cọc đồng M3.',
    relations: [
      'Nhận nguồn từ Khối pin 3S và giắc sạc DC 12.6V phía sau',
      'Truyền nguồn 5V và giao tiếp I2C lên Máy tính nhúng Jetson Nano',
      'Xuất tín hiệu điều khiển xuống Động cơ trái và Động cơ phải',
    ],
    realWorldApps: [
      'Bo mạch công suất & điều khiển đa kênh cho robot giáo dục',
      'Tích hợp màn hình OLED giám sát IP khi kết nối Wi-Fi',
    ],
    specs: [
      { label: 'Bo mạch', value: 'Waveshare JetBot Expansion Board' },
      { label: 'Hiển thị', value: 'Màn hình OLED 0.91" phía đuôi' },
      { label: 'Cổng & Nút', value: 'Công tắc trượt, BOOT, RESET, giắc 12.6V' },
      { label: 'Giao tiếp', value: 'I2C điều khiển PWM động cơ & INA219' },
    ],
    explodeVector: [0, 0.78, 0],
    explodeRange: [0.35, 0.85],
    anchorLocal: [0, 0.65, -0.45],
    focusOffset: [1.8, 1.15, -1.9],
  },

  jetson_nano: {
    id: 'jetson_nano',
    vietnameseName: 'Máy tính nhúng NVIDIA Jetson Nano',
    englishName: 'NVIDIA Jetson Nano Developer Kit',
    category: 'Điện toán & Điều khiển',
    shortLabel: 'Jetson Nano',
    functionDesc:
      'Bộ não xử lý trung tâm chạy hệ điều hành Linux (Ubuntu/JetPack), xử lý luồng ảnh camera, dữ liệu điểm quét LiDAR và chạy mô hình học máy/thuật toán điều hướng.',
    workingPrinciple:
      'Trang bị GPU kiến trúc Maxwell 128 nhân CUDA và CPU ARM Cortex-A57 4 nhân trên module SoM gắn vào bo mạch chủ; giao tiếp ngoại vi qua CSI, GPIO 40-pin, USB và Ethernet.',
    aiRole:
      'Thực thi mạng nơ-ron thị giác máy tính (bám làn, phát hiện vật cản), thuật toán lập bản đồ SLAM và lập kế hoạch đường đi cho toàn hệ thống.',
    systemPosition: 'Tầng thứ 3 nằm ngay trên Bo mạch mở rộng, kẹp dưới khối tản nhiệt đen.',
    relations: [
      'Nhận ảnh số tốc độ cao từ Camera qua Cáp ribbon CSI',
      'Nhận dữ liệu quét 360° từ tháp RPLIDAR qua cổng USB',
      'Gửi lệnh điều tốc động cơ xuống Bo mạch mở rộng qua GPIO/I2C',
    ],
    realWorldApps: [
      'Điện toán biên (Edge AI) cho xe tự hành cỡ nhỏ',
      'Hệ thống nhận dạng vật thể thời gian thực bằng TensorRT',
    ],
    specs: [
      { label: 'Nền tảng tham chiếu', value: 'NVIDIA Jetson Nano Dev Kit' },
      { label: 'Giao tiếp mở rộng', value: 'Hàng chân GPIO 40-pin chuẩn' },
      { label: 'Kết nối không dây', value: 'Card Wi-Fi kép + 2 dây U.FL ra anten' },
      { label: 'Lưu trữ', value: 'Khe thẻ nhớ MicroSD dưới module' },
    ],
    explodeVector: [0, 1.32, 0],
    explodeRange: [0.45, 0.92],
    anchorLocal: [0, 0.82, -0.25],
    focusOffset: [1.9, 1.3, -1.8],
  },

  ports: {
    id: 'ports',
    vietnameseName: 'Cụm cổng USB 3.0, Ethernet RJ45 & HDMI/DP',
    englishName: 'USB 3.0, Gigabit Ethernet & Video I/O Cluster',
    category: 'Cảm biến & Kết nối',
    shortLabel: 'Cổng USB & Mạng',
    functionDesc:
      'Cung cấp các giao diện kết nối vật lý tốc độ cao để gắn cảm biến RPLIDAR, truyền dữ liệu mạng LAN có dây, xuất hình ảnh ra màn hình ngoài và nạp gỡ lỗi.',
    workingPrinciple:
      'Tích hợp trực tiếp trên cạnh bên của bo mạch chủ Jetson Nano gồm 4 cổng USB 3.0 Type-A (lõi xanh dương), 1 cổng mạng Gigabit Ethernet RJ45 vỏ bọc chống nhiễu và cụm DisplayPort/HDMI xếp tầng.',
    aiRole:
      'Cho phép kỹ sư SSH/VNC qua mạng LAN để huấn luyện, kiểm tra trực tiếp dữ liệu ROS/Camera và kết nối bộ chuyển đổi USB-UART của RPLIDAR.',
    systemPosition: 'Cạnh bên trái của tầng Máy tính nhúng Jetson Nano.',
    relations: [
      'Hàn trực tiếp lên PCB của Máy tính nhúng Jetson Nano',
      'Kết nối cáp USB tín hiệu từ tháp RPLIDAR phía trên',
    ],
    realWorldApps: [
      'Gỡ lỗi robot trực tiếp bằng màn hình và bàn phím',
      'Truyền dữ liệu cảm biến băng thông rộng qua USB 3.0 & LAN',
    ],
    specs: [
      { label: 'USB', value: '4× USB 3.0 Type-A xếp đôi' },
      { label: 'Mạng có dây', value: '1× Gigabit Ethernet RJ45' },
      { label: 'Xuất hình ảnh', value: '1× HDMI + 1× DisplayPort' },
      { label: 'Phụ trợ', value: 'Micro-USB Debug & giắc nguồn 5V' },
    ],
    explodeVector: [-0.95, 1.32, 0],
    explodeRange: [0.48, 0.92],
    anchorLocal: [0.58, 0.85, 0.05],
    focusOffset: [2.0, 1.2, 0.5],
  },

  heatsink_fan: {
    id: 'heatsink_fan',
    vietnameseName: 'Khối tản nhiệt nhôm & Quạt làm mát 40x40mm',
    englishName: 'Anodized Aluminum Heatsink & 40mm Cooling Fan',
    category: 'Điện toán & Điều khiển',
    shortLabel: 'Tản nhiệt & Quạt',
    functionDesc:
      'Hấp thụ và tản lượng nhiệt lớn sinh ra từ chip xử lý GPU/CPU Jetson Nano khi chạy các tác vụ thị giác máy tính liên tục.',
    workingPrinciple:
      'Khối nhôm đen với 10 lá tản nhiệt xẻ rãnh tăng diện tích tiếp xúc không khí; quạt 40x40mm lắp phía trên tạo luồng gió cưỡng bức đẩy khí nóng ra ngoài.',
    aiRole:
      'Giữ nhiệt độ SoC dưới ngưỡng quá nhiệt (thermal throttling), giúp tốc độ khung hình suy luận AI (FPS) ổn định trong thời gian dài.',
    systemPosition: 'Gắn trực tiếp lên bề mặt module Tegra của Jetson Nano, bên dưới tấm đỡ RPLIDAR.',
    relations: [
      'Tiếp xúc nhiệt trực tiếp với lưng module Jetson Nano',
      'Cấp nguồn điều tốc PWM từ chân quạt trên bo mạch Jetson',
    ],
    realWorldApps: [
      'Làm mát chủ động cho thiết bị Edge AI công suất 10W',
      'Hệ thống nhúng hoạt động liên tục trong môi trường kín',
    ],
    specs: [
      { label: 'Khối tản nhiệt', value: 'Nhôm đen anodized xẻ rãnh ngang' },
      { label: 'Quạt làm mát', value: 'Quạt 5V kích thước 40×40×10 mm' },
      { label: 'Chế độ quạt', value: 'Tự động quay khi hệ thống bật' },
    ],
    explodeVector: [0, 1.92, 0],
    explodeRange: [0.55, 0.96],
    anchorLocal: [0, 1.04, 0],
    focusOffset: [1.8, 1.5, 1.6],
  },

  rplidar: {
    id: 'rplidar',
    vietnameseName: 'Cụm Radar quét Laser 360° Slamtec RPLIDAR',
    englishName: 'Slamtec RPLIDAR 360° Laser Range Scanner & Belt Drive',
    category: 'Cảm biến & Kết nối',
    shortLabel: 'Radar RPLIDAR 360°',
    functionDesc:
      'Đo khoảng cách tới mọi vật cản xung quanh robot trong mặt phẳng ngang 360°, phục vụ vẽ bản đồ SLAM và tránh vật cản đa hướng.',
    workingPrinciple:
      'Động cơ DC mini RF-500TB gắn bên dưới dẫn động dây curoa cao su làm quay cụm đầu phát/thu tia laser hồng ngoại ở tốc độ ~360 vòng/phút; đo góc và khoảng cách theo nguyên lý tam giác lượng quang học.',
    aiRole:
      'Cung cấp đám mây điểm khoảng cách 2D (LaserScan) giúp robot phát hiện chướng ngại vật kể cả ngoài vùng nhìn camera và định vị trên bản đồ.',
    systemPosition: 'Tầng cao nhất trên đỉnh robot, đặt trên tấm đỡ đen vượt qua tầm anten và quạt.',
    relations: [
      'Nâng đỡ bởi tầng tấm đệm đen và 4 cọc đồng M3 + 4 cọc nhựa đen',
      'Truyền dữ liệu đo về cổng USB Jetson Nano qua cáp chuyển đổi',
      'Cấp nguồn quay động cơ từ mạch mở rộng hoặc adapter USB',
    ],
    realWorldApps: [
      'Lập bản đồ nội thất 2D SLAM (Simultaneous Localization and Mapping)',
      'Robot tự hành tránh va chạm 360° trong nhà kho & phòng lab',
    ],
    specs: [
      { label: 'Cảm biến', value: 'Slamtec RPLIDAR A1 (theo ảnh thực tế)' },
      { label: 'Góc quét', value: '360° liên tục quanh trục đứng' },
      { label: 'Cơ cấu quay', value: 'Động cơ RF-500TB + Puli + Dây curoa' },
      { label: 'Tốc độ mô phỏng', value: '360 RPM (6.0 Hz)' },
    ],
    isSimulatedNote: 'Tia quét LiDAR trong chế độ Tự hành/Lái xe được tính toán mô phỏng theo hình học vật cản 3D trên sàn.',
    explodeVector: [0, 2.68, 0],
    explodeRange: [0.65, 1.0],
    anchorLocal: [0, 1.54, -0.05],
    focusOffset: [2.0, 2.0, 1.9],
  },

  camera: {
    id: 'camera',
    vietnameseName: 'Cụm Camera góc rộng 160° & Giá đỡ nhôm xanh',
    englishName: 'IMX219 Wide-Angle Camera & Aluminum Bracket',
    category: 'Cảm biến & Kết nối',
    shortLabel: 'Camera AI trước',
    functionDesc:
      'Thu nhận hình ảnh trực tiếp phía trước mũi robot để thực hiện bài toán thị giác máy tính: nhận diện vật cản, bám làn đường và theo dấu đối tượng.',
    workingPrinciple:
      'Ống kính góc siêu rộng hội tụ ánh sáng lên cảm biến CMOS màu gắn trên PCB xanh lá; giá đỡ nhôm chữ L cho phép điều chỉnh góc chúi xuống mặt sàn.',
    aiRole:
      'Là nguồn dữ liệu thị giác đầu vào quan trọng nhất cho các mô hình học sâu trên Jetson Nano (Collision Avoidance, Road Following).',
    systemPosition: 'Lắp ở mũi trước khung gầm, hướng ống kính thẳng về phía trước.',
    relations: [
      'Giá đỡ chữ L bắt 2 ốc vít lên mũi Khung gầm xanh lá',
      'Nối với Jetson Nano thông qua dải Cáp ribbon dẹt AWM 20706',
    ],
    realWorldApps: [
      'Xe tự hành bám vạch đường và nhận diện biển báo',
      'Hệ thống tránh vật cản bằng mạng nơ-ron tích chập (CNN)',
    ],
    specs: [
      { label: 'Cảm biến tham chiếu', value: 'Sony IMX219 8MP (chuẩn JetBot)' },
      { label: 'Góc nhìn', value: 'Ống kính góc rộng ~160° FOV' },
      { label: 'Giá đỡ', value: 'Nhôm xanh lá chữ L chỉnh góc nghiêng' },
      { label: 'Giao diện', value: 'MIPI CSI-2 15-pin' },
    ],
    explodeVector: [0, 0.28, 1.18],
    explodeRange: [0.1, 0.6],
    anchorLocal: [0, 0.68, 0.96],
    focusOffset: [1.5, 1.15, 2.3],
  },

  ribbon_cable: {
    id: 'ribbon_cable',
    vietnameseName: 'Cáp dẹt truyền dữ liệu Camera (FFC AWM 20706)',
    englishName: 'MIPI CSI-2 Flat Flexible Ribbon Cable',
    category: 'Cảm biến & Kết nối',
    shortLabel: 'Cáp ribbon camera',
    functionDesc:
      'Truyền dẫn tín hiệu hình ảnh kỹ thuật số tốc độ cao từ cảm biến camera phía trước về cổng MIPI CSI trên Jetson Nano.',
    workingPrinciple:
      'Dải cáp đồng dẹt 15 đường mạch song song cách điện bằng màng polyester trắng mỏng (in mã AWM 20706 105C 60V VW-1), uốn cong mềm dẻo từ đầu camera vào khe ZIF của Jetson.',
    aiRole:
      'Đảm bảo băng thông truyền khung hình 30–60 FPS độ trễ cực thấp (chỉ vài micro-giây) trực tiếp vào bộ nhớ GPU.',
    systemPosition: 'Uốn vòng phía trên mũi trước, nối từ mặt trên Camera vào Bo mạch Jetson Nano.',
    relations: [
      'Cắm vào đầu kẹp ZIF trên bo mạch Camera',
      'Cắm vào cổng CSI-0 trên bo mạch Máy tính nhúng Jetson Nano',
    ],
    realWorldApps: [
      'Kết nối camera nhúng trên Raspberry Pi & NVIDIA Jetson',
      'Hệ thống truyền dẫn tín hiệu gọn nhẹ trong robot cỡ nhỏ',
    ],
    specs: [
      { label: 'Ký hiệu cáp', value: 'AWM 20706 105C 60V VW-1 (theo ảnh)' },
      { label: 'Số lõi', value: '15 chân dẹt FFC pitch 1.0 mm' },
      { label: 'Chuẩn tín hiệu', value: 'MIPI CSI-2 tốc độ cao' },
    ],
    explodeVector: [0, 0.95, 0.85],
    explodeRange: [0.2, 0.72],
    anchorLocal: [0, 1.18, 0.75],
    focusOffset: [1.6, 1.5, 2.0],
  },

  antennas: {
    id: 'antennas',
    vietnameseName: 'Cặp Anten Wi-Fi / Bluetooth & Đế đồng SMA',
    englishName: 'Dual Band Wi-Fi/BLE Antennas & SMA Connectors',
    category: 'Cảm biến & Kết nối',
    shortLabel: '2 Anten không dây',
    functionDesc:
      'Tăng cường khả năng thu phát sóng Wi-Fi và Bluetooth giúp lập trình viên kết nối JupyterLab, truyền video và điều khiển robot từ xa ổn định.',
    workingPrinciple:
      'Hai thân anten định hướng thẳng đứng vặn vào đầu nối đồng thau chuẩn RP-SMA bắt xuyên qua mép sau khung gầm; truyền tín hiệu qua hai sợi cáp đồng trục U.FL mảnh màu đen vào card mạng.',
    aiRole:
      'Cho phép truyền luồng video suy luận AI thời gian thực về máy tính giám sát hoặc nhận lệnh điều hướng qua mạng không dây.',
    systemPosition: 'Hai góc trái và phải phía sau khung gầm xanh lá.',
    relations: [
      'Đế đồng SMA bắt xuyên qua hai lỗ sau của Khung gầm',
      'Dây đồng trục đen mảnh nối lên card Wi-Fi trên Jetson Nano',
    ],
    realWorldApps: [
      'Điều khiển và giám sát robot từ xa qua mạng Wi-Fi 2.4/5 GHz',
      'Truyền dữ liệu ROS topic giữa robot và trạm điều khiển',
    ],
    specs: [
      { label: 'Số lượng', value: '2 anten băng kép (2.4 / 5 GHz)' },
      { label: 'Đầu nối', value: 'Chân đế SMA đồng thau mạ vàng' },
      { label: 'Cáp dẫn', value: '2 dây đồng trục đen IPEX/U.FL' },
    ],
    explodeVector: [0, 0.85, -0.82],
    explodeRange: [0.05, 0.5],
    anchorLocal: [0.54, 1.0, -0.78],
    focusOffset: [1.9, 1.4, -2.1],
  },

  wiring_standoffs: {
    id: 'wiring_standoffs',
    vietnameseName: 'Cọc đồng M3, Ốc vít & Hệ thống dây tín hiệu',
    englishName: 'Brass M3 Standoffs, Fasteners & Wiring Harness',
    category: 'Cơ khí & Khung',
    shortLabel: 'Cọc đồng & Dây dẫn',
    functionDesc:
      'Định vị khoảng cách phân tầng chính xác giữa các bo mạch, cố định chắc chắn các cụm cơ khí và phân phối nguồn/tín hiệu giữa các tầng.',
    workingPrinciple:
      'Các trụ lục giác bằng đồng thau M3 tạo không gian thông thoáng cho pin, luồng gió tản nhiệt và dây dẫn; các dây nguồn đỏ/vàng/đen và dây jumper truyền điện áp và tín hiệu logic.',
    aiRole:
      'Giữ vững cấu trúc nhiều tầng chống rung lắc khi robot di chuyển và đảm bảo nguồn nuôi sạch, an toàn cho toàn mạch điện tử.',
    systemPosition: 'Phân bố dọc các góc nâng giữa Khung gầm, HAT, Jetson Nano và tấm đỡ RPLIDAR.',
    relations: [
      'Liên kết cơ khí 4 tầng: Khung gầm ↔ HAT ↔ Tấm giữa ↔ Tháp RPLIDAR',
      'Dây jumper nối chân GPIO và dây nguồn đỏ-vàng-đen cấp điện tầng trên',
    ],
    realWorldApps: [
      'Lắp ráp mô-đun điện tử nhiều tầng chuẩn công nghiệp M3',
      'Quản lý cáp gọn gàng chống nhiễu và tránh kẹt bánh xe',
    ],
    specs: [
      { label: 'Trụ đỡ', value: 'Cọc lục giác đồng thau M3 & cọc nhựa đen' },
      { label: 'Dây dẫn', value: 'Dây nguồn đỏ/vàng/đen, jumper GPIO & USB' },
      { label: 'Liên kết', value: 'Ốc vít Phillips thép không gỉ' },
    ],
    explodeVector: [0.75, 0.9, -0.55],
    explodeRange: [0.3, 0.88],
    anchorLocal: [-0.48, 0.92, -0.55],
    focusOffset: [-1.8, 1.25, -1.9],
  },
};

export const COMPONENT_LIST: JetbotComponentInfo[] = Object.values(JETBOT_COMPONENTS);

export const REFERENCE_PHOTOS: ReferencePhoto[] = [
  {
    id: 'rear',
    title: 'Mặt sau trực diện — Anten, Bo mạch & Motor RPLIDAR',
    angle: 'Góc sau thẳng',
    url: '/assets/aistudio/1793244140673_3068177362103240905_3068177362103240905_999c5d7b46ec87e4222f865fa0ead56d_876e576c.jpg',
    description:
      'Thấy rõ 2 anten đứng trên đế SMA đồng, công tắc trượt, giắc nguồn 12.6V trên bo Waveshare, hàng chân GPIO 40-pin với dây jumper, dây nguồn vàng/đỏ và motor RF-500 màu bạc dưới tháp RPLIDAR.',
    highlightedComponents: ['antennas', 'expansion_board', 'rplidar', 'casters', 'wiring_standoffs'],
  },
  {
    id: 'rear_angle',
    title: 'Nghiêng sau trên — Đỉnh RPLIDAR, Dây curoa & OLED',
    angle: 'Góc nghiêng 45° phía sau',
    url: '/assets/aistudio/1793244140683_3068177362103240905_3068177362103240905_26bcdcdbfa9661ab39a6d0933eef784b_32480a93.jpg',
    description:
      'Quan sát rõ dây curoa cao su bọc quanh puli motor kéo trục quay RPLIDAR, quạt làm mát đặt bên dưới tấm đỡ, chữ in Waveshare và cửa sổ màn hình OLED.',
    highlightedComponents: ['rplidar', 'heatsink_fan', 'expansion_board', 'jetson_nano'],
  },
  {
    id: 'side_right',
    title: 'Mặt bên phải — Mâm xanh 12 cánh, Tản nhiệt & Camera',
    angle: 'Nhìn ngang bên phải',
    url: '/assets/aistudio/1793244140688_3068177362103240905_3068177362103240905_2613f4e85334f8045fe8817a09d6b968_e77c63d3.jpg',
    description:
      'Thể hiện đầy đủ tỷ lệ chiều cao 4 tầng: bánh xe mâm tuabin xanh 12 cánh, 2 bánh xoay gầm trước-sau, khối lá nhôm tản nhiệt + quạt, giá đỡ camera xanh lá và đường cong cáp ribbon trắng.',
    highlightedComponents: ['wheel_right', 'camera', 'ribbon_cable', 'heatsink_fan', 'chassis'],
  },
  {
    id: 'front',
    title: 'Mũi trước trực diện — Camera 160° & Cáp FFC AWM 20706',
    angle: 'Góc trước thẳng',
    url: '/assets/aistudio/1793244140693_3068177362103240905_3068177362103240905_23285d03e94780dd9cc544dfefca76e4_4d8c6a40.jpg',
    description:
      'Cận cảnh ống kính góc rộng trên giá nhôm xanh lá bắt 2 ốc vít, dải cáp trắng AWM 20706 vươn thẳng lên trước tháp RPLIDAR và cụm bánh xoay dẫn hướng phía trước.',
    highlightedComponents: ['camera', 'ribbon_cable', 'casters', 'chassis'],
  },
  {
    id: 'top',
    title: 'Từ đỉnh nhìn xuống — Bố cục đĩa tròn & Tháp Radar',
    angle: 'Từ trên xuống (Top-down)',
    url: '/assets/aistudio/1793244140698_3068177362103240905_3068177362103240905_0e20460306e593598b655c7b569f861a_68754907.jpg',
    description:
      'Nhìn rõ hình dáng tròn của khung gầm nhôm xanh lá với 2 rãnh khoét bánh xe, chữ dập nổi RPLIDAR trên đỉnh tháp xoay và dây curoa truyền động.',
    highlightedComponents: ['rplidar', 'chassis', 'antennas', 'ribbon_cable'],
  },
  {
    id: 'side_left_ports',
    title: 'Mặt bên trái — Cụm cổng USB 3.0, Ethernet RJ45 & HDMI/DP',
    angle: 'Nhìn ngang bên trái',
    url: '/assets/aistudio/1793244140702_3068177362103240905_3068177362103240905_a832d2c57251180c53fc038304119dc6_6f56ca08.jpg',
    description:
      'Thấy chi tiết dãy cổng giao tiếp trên Jetson Nano gồm HDMI/DisplayPort, 4 cổng USB 3.0 lõi xanh, cổng mạng RJ45, đồng thời lộ rõ 2 hốc phát/thu tia laser của tháp RPLIDAR.',
    highlightedComponents: ['ports', 'jetson_nano', 'rplidar', 'wheel_left'],
  },
  {
    id: 'battery_rear',
    title: 'Khoang gầm sau — Khối pin 3S 18650 xanh dương',
    angle: 'Nghiêng đáy sau',
    url: '/assets/aistudio/1793244140707_3068177362103240905_3068177362103240905_3627f593a484c018f5d2b453b0f88dfe_41a67cb8.jpg',
    description:
      'Góc chụp cận cho thấy rõ 3 cell pin 18650 màu xanh dương nằm trong khay đen giữa khung gầm và bo Waveshare cùng đầu giắc cắm trắng 4 chân.',
    highlightedComponents: ['battery', 'expansion_board', 'casters', 'wiring_standoffs'],
  },
  {
    id: 'bottom',
    title: 'Mặt dưới gầm xe — 2 Động cơ DC bạc & 2 Bánh xoay crom',
    angle: 'Nhìn từ dưới đáy',
    url: '/assets/aistudio/1793244140711_3068177362103240905_3068177362103240905_5887fc02151a9ee815a17c08786f2aea_6b428b17.jpg',
    description:
      'Toàn cảnh mặt đáy khung nhôm xanh: 2 động cơ DC giảm tốc vỏ thép bạc đặt đối trục, khớp nối lục giác đồng thau, bó dây JST luồn qua khe khung và 2 bánh xoay 360° trước–sau.',
    highlightedComponents: ['motor_left', 'motor_right', 'casters', 'chassis'],
  },
];

export const DEFAULT_ARENA_OBSTACLES: ArenaObstacle[] = [
  { id: 'obs-1', x: -2.4, z: 2.6, width: 1.3, depth: 1.3, height: 1.0, kind: 'crate', label: 'Thùng hàng A1' },
  { id: 'obs-2', x: 2.8, z: 1.8, width: 1.4, depth: 1.1, height: 0.9, kind: 'crate', label: 'Thùng hàng B2' },
  { id: 'obs-3', x: 0.0, z: 4.5, width: 2.2, depth: 0.65, height: 0.85, kind: 'barrier', label: 'Rào chắn trung tâm' },
  { id: 'obs-4', x: -4.2, z: -1.8, width: 1.2, depth: 1.2, height: 1.05, kind: 'crate', label: 'Thùng thiết bị C3' },
  { id: 'obs-5', x: 3.8, z: -2.9, width: 0.85, depth: 0.85, height: 0.9, kind: 'cone', label: 'Nón tiêu D1' },
  { id: 'obs-6', x: -1.6, z: -4.4, width: 1.8, depth: 0.65, height: 0.85, kind: 'barrier', label: 'Rào chắn Nam' },
  { id: 'obs-7', x: 5.8, z: 4.8, width: 0.85, depth: 0.85, height: 0.9, kind: 'cone', label: 'Nón tiêu E2' },
];
