Tiếp tục phát triển dự án Animation Studio hiện tại tại D:\Animation-Studio.

Trước tiên hãy đọc AGENTS.md, README.md, cấu trúc source code, các skill đã cài đặt và kiểm tra tiến độ thực tế của dự án. Kế thừa toàn bộ chức năng đang có, không khởi tạo lại dự án và không làm hỏng pipeline hiện tại.

Tôi muốn nâng cấp hệ thống thành một ứng dụng sản xuất YouTube Shorts animation có thể sử dụng hằng ngày mà không cần chat trực tiếp với Codex.

## 1. Local Dashboard

Xây dựng dashboard web hiện đại, chạy local trên Windows.

Dashboard cần có:
- Tạo video từ ý tưởng hoặc kịch bản.
- Lựa chọn phong cách đồ họa.
- Lựa chọn thời lượng, tỷ lệ video, ngôn ngữ và giọng đọc.
- Bật/tắt phụ đề, sound effects và nhạc nền.
- Quản lý project, kịch bản, storyboard, nhân vật và assets.
- Preview video bằng Remotion Player.
- Quản lý hàng đợi render, tiến độ, lỗi và lịch sử.
- Cho phép chỉnh sửa và tạo lại từng phân cảnh.
- Xuất file MP4 và mở thư mục output.

Ưu tiên tái sử dụng stack React/TypeScript hiện tại. Sử dụng cơ sở dữ liệu local phù hợp, ưu tiên SQLite nếu cần.

Tạo file start-studio.bat để tôi chỉ cần nhấn đúp là hệ thống khởi động và mở dashboard.

## 2. Codex Agent Integration

Tích hợp Codex CLI hoặc Codex SDK chính thức vào backend để dashboard có thể gọi Codex thực hiện các công đoạn AI tự động.

Ưu tiên sử dụng tài khoản ChatGPT Plus đã đăng nhập thông qua cơ chế xác thực chính thức của Codex CLI.

Không sử dụng API trả phí nếu chưa được tôi đồng ý. Không trích xuất token đăng nhập hoặc sử dụng API không chính thức.

Thiết kế job runner có structured JSON output, logging, timeout, retry, cancel và khả năng tiếp tục khi lỗi.

Chỉ cấp quyền cần thiết trong workspace. Dashboard mặc định chỉ chạy trên localhost.

Tiết kiệm hạn mức Codex bằng cách tái sử dụng template và asset, caching kết quả, tránh đọc lại toàn bộ repo và tránh tạo lại source code không cần thiết cho mỗi video.

## 3. Style Engine

Xây dựng hệ thống style preset có khả năng mở rộng.

Các phong cách mục tiêu:
- 2D Cartoon
- Paper Cutout
- 2.5D Storytelling
- Comic Book
- Motion Graphics
- Oil Painting
- Watercolor
- Anime
- 3D Cartoon

Mỗi style preset cần quản lý:
- Màu sắc và texture.
- Nhân vật và background.
- Quy tắc bố cục.
- Camera và chuyển động.
- Transition.
- Font chữ và phụ đề.
- Yêu cầu asset, ánh sáng và hiệu ứng.
- Template Remotion tương ứng.

Tạo style registry để dashboard tự động hiển thị các style thực sự đã được triển khai.

Ưu tiên triển khai hoàn chỉnh 2D Cartoon, Paper Cutout và 2.5D trước. Các style chưa hoàn thiện phải hiển thị rõ trạng thái, không giả lập rằng đã hỗ trợ đầy đủ.

Nếu thiếu asset, hệ thống phải báo rõ và hỗ trợ nhập ảnh hoặc asset từ bên ngoài.

Không tạo lại nhân vật từ đầu trong mỗi phân cảnh. Xây dựng character library để duy trì tính nhất quán giữa các cảnh và video.

Chỉ cài thêm skill, package hoặc repo khi thực sự cần thiết.

Thiết kế Image Generation Provider để có thể tích hợp ComfyUI hoặc API tạo ảnh trong tương lai mà không phải viết lại pipeline.

## 4. Audio Engine

Bổ sung ba lớp âm thanh độc lập:
- Voiceover.
- Sound effects.
- Background music.

Tự động đề xuất SFX theo nội dung, hành động và timestamp của storyboard.

Xây dựng thư viện SFX và nhạc nền có thể tái sử dụng, hỗ trợ file âm thanh do người dùng cung cấp hoặc tài nguyên có quyền sử dụng phù hợp.

Hỗ trợ:
- Bật/tắt từng lớp âm thanh.
- Điều chỉnh âm lượng.
- Fade in, fade out.
- Audio ducking khi có lời thoại.
- Loop nhạc nền khi cần.
- Đồng bộ âm thanh với phân cảnh.
- Chuẩn hóa âm lượng và tránh clipping.

Không tải nhạc có bản quyền trái phép hoặc sử dụng dịch vụ trả phí khi chưa được cho phép.

## 5. Quy trình sản xuất

Hoàn thiện pipeline:

Idea -> Script -> Storyboard -> Style & Assets -> Voiceover -> Subtitles -> Sound Design -> Animation -> Preview -> Quality Check -> Render -> Export.

Cung cấp hai chế độ:
- Automatic: tự động xử lý toàn bộ pipeline nếu đủ tài nguyên và quyền.
- Assisted: cho phép tôi duyệt và chỉnh sửa ở từng bước.

Các bước phải lưu trạng thái để khi xảy ra lỗi không phải chạy lại toàn bộ.

## 6. Cấu hình máy tính

Windows
Intel Core i7-13620H
RAM 24GB DDR5
NVIDIA RTX 4060 Laptop GPU 8GB VRAM

Toàn bộ model tải mới phải lưu vào:
D:\ai-models

Không tự động tải các model lớn không cần thiết hoặc cài đặt dịch vụ trả phí.

Ưu tiên chạy các tác vụ AI nặng tuần tự để tránh thiếu RAM và VRAM.

## 7. Kết quả yêu cầu

Không chỉ phân tích hoặc đưa ra kế hoạch. Hãy trực tiếp triển khai trên codebase hiện tại, theo từng giai đoạn có thể kiểm thử.

Kiểm tra dashboard, Codex integration, audio engine, style selection, preview và render thực tế.

Tạo ít nhất một video mẫu end-to-end.

Cập nhật README.md và AGENTS.md để các phiên Codex sau hiểu kiến trúc và tiếp tục phát triển đúng hướng.

Ghi rõ những chức năng đã hoàn thành, chưa hoàn thành, giới hạn kỹ thuật và cách sử dụng.

Mục tiêu cuối cùng: tôi chỉ cần mở dashboard, nhập chủ đề, chọn phong cách và cấu hình, nhấn Generate rồi nhận video hoàn chỉnh để đăng YouTube.