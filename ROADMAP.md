# Lộ trình

## Phase 0 — Setup

- [x] Kiểm tra ổ D, Git/Node/npm/Python/FFmpeg/GPU.
- [x] Clone CStack, VieNeu và Remotion Skills vào _vendor, ghi revision.
- [x] Cài skill ở phạm vi dự án, khởi tạo Git và Remotion 4.0.552.
- [x] Tái sử dụng model VieNeu/codec tại D:\ai-models, thử ONNX CPU.
- [x] Mở Remotion Studio và chạy smoke render.
- [x] Tạo script PowerShell, tài liệu và asset-library riêng.

## Phase 1 — First Animation

- [x] Kịch bản nguyên bản: Chia bánh mì cho công bằng.
- [x] Hai nhân vật SVG, bối cảnh phòng trọ, 7 cảnh trong JSON.
- [x] 17 WAV câu thoại, cache, timing thật và SRT.
- [x] Bảng keyframe và MP4 storyboard có audio/phụ đề.
- [x] Người dùng duyệt storyboard/nội dung/giọng.
- [x] Dựng diễn hoạt đầy đủ từ storyboard đã duyệt.
- [x] Preview chuyển động và sửa lỗi.
- [x] Render final 1080x1920 H.264/AAC, QA hình/audio/thông số.
- [ ] Người dùng đánh giá; dừng trước Phase 2.

## Phase 2 — Reusable Engine (chưa triển khai)

Chuẩn hóa thư viện rig/biểu cảm/chuyển động, bối cảnh và schema; thử episode 2–3; bổ sung cache/render từng đoạn khi thực tế cho thấy cần. Không xây framework tổng quát trước khi có ví dụ đủ khác nhau.

## Phase 3 — Automation (chưa triển khai)

Nhập ý tưởng → Codex viết dữ liệu có cấu trúc → chọn asset → TTS/timing/render local → kiểm duyệt. Chỉ nghiên cứu `codex exec` và structured output chính thức; queue/batch sau khi pipeline ổn định.

## Phase 4 — YouTube Growth (chưa triển khai)

Ghi chủ đề/video đã đăng, thu retention/lượt xem do người dùng cung cấp, kiểm nghiệm hook và diễn biến. Mỗi tập có câu chuyện riêng. Dashboard và auto-upload chỉ khi được yêu cầu. Không hứa duyệt kiếm tiền.
