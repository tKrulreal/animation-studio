# AI Animation Studio

Giao tiếp tiếng Việt. Phạm vi duy nhất: D:\Animation-Studio; mọi model AI ở D:\ai-models.
Không sửa PeakCut, YouTube-AI hoặc dự án khác. Không thay đổi cấu hình global.
Đọc tools/Environment.ps1 trước tác vụ tải model; dot-source trong mỗi tiến trình PowerShell.
HF_HOME=D:\ai-models\huggingface, HF_HUB_CACHE=D:\ai-models\huggingface\hub,
TORCH_HOME=D:\ai-models\torch. Cache, TEMP và output phải nằm trong dự án.

## Workflow

Sử dụng .agents/skills/video-script, animated-video, asset-library và remotion-best-practices.
Tái sử dụng khung CStack và camera kit; thông tin upstream trong docs/provenance.json.
Kiểm tra README, license, dependency và nội dung script trước khi thực thi từ bên ngoài.
_vendor và node_modules không được commit. Không ghi đè skill global.
Không API trả phí, subscription mới, ComfyUI, model tạo video nặng hoặc auto-upload.
Dashboard local và tích hợp Codex CLI đã được người dùng cho phép ngày 2026-12-30.
Không lấy cookie/session token ChatGPT để mô phỏng API. Backend dùng CLI chính thức,
đăng nhập ChatGPT qua codex login, read-only, ephemeral, JSON schema, shell tool tắt.
Không đọc auth.json, không dùng API key/endpoint riêng; không đổi config global.

## Dashboard (kiến trúc hiện hành)

Nhấn đúp start-studio.bat → tools/Start-Dashboard.ps1 → http://127.0.0.1:3210.
stop-studio.bat dừng server và tiến trình con; mở lại để tiếp tục từ checkpoint.
Node 24+, React/TS/Remotion Player 4.0.552 + Vite; backend Node HTTP + node:sqlite.
Source: dashboard/ (UI), studio/ (domain/store/Codex/runner/API/render), shared/
(style/character registry), src/studio/ (template dùng chung Player/render).
Database riêng studio-data/studio.sqlite; không đổi schema SQLite CStack đã có.
EP001 và src/Root.tsx vẫn giữ nguyên. Không khởi tạo lại source khi tạo video.

Job chạy tuần tự; API bind loopback, kiểm tra Host/Origin và CSRF token.
Không mở ra mạng LAN/internet. Chỉ backend thực hiện các lệnh cố định;
kịch bản/ý tưởng/AI JSON không được ghép vào shell hoặc thực thi như code.
Job status/step/event trong DB; checkpoints/nội dung trong episodes/p-<uuid>/;
output/p-<uuid>/ có preview.mp4, final.mp4, captions.srt, metadata.json, qa.json.
Restart: running/cancelling → interrupted; queued tự chạy; failed/interrupted
cần Tiếp tục. Không tự retry quota/auth; lỗi mạng tạm thời tối đa một lần.
Không ghi reasoning/raw Codex JSONL/token vào log. Log chỉ stage, lỗi và usage counts.
Template fingerprint vô hiệu cache khi source đổi. Khi tái sử dụng bundle phải
sync media mới vào bundle/public (Windows copy, không symlink).
Cache hình tách khỏi mix: đổi âm lượng/nhạc không cần render lại picture nếu
visual/timing không đổi. Cache TTS theo câu, giọng và model revision.

Ba style ready: 2d-cartoon, paper-cutout, storytelling-25d. Sáu style còn lại
planned; chỉ gắn ready sau khi có template/asset/render QA thực tế.
Template SVG có giới hạn: Tí/Bông, 10 đạo cụ, 5 hành động; không giả là AI video
tự do hoặc 3D thật. Mô tả visual không tự biến thành rig mới.
Provider ảnh: imported local; ComfyUI/API là điểm mở rộng chưa triển khai.
Asset nhập tối đa 20MB; ảnh PNG/JPEG/WebP; audio WAV/MP3/M4A/OGG tối đa 10 phút;
lưu nguồn/quyền/hash. Metadata xuất phải mang rights của asset thực sự dùng.
Voice/SFX/music là ba lớp độc lập; nhạc chỉ từ file có quyền do người dùng nhập.
Không tổng hợp nhạc bằng code để thay thế Sound plugin; không tải nhạc bảo hộ.

## Sản xuất

Mặc định tiếng Việt, 1080x1920, 30fps, 30–60 giây, H.264/AAC.
Episode nằm trong episodes/<id>; JSON là nguồn nội dung. Timing cuối từ WAV thực tế.
Phụ đề theo câu thu riêng; không gọi là alignment từng từ nếu chưa đo alignment.
Assisted: duyệt storyboard trong dashboard trước voice/animation; duyệt preview
trước final. Không duyệt preview cũ nếu revision đã đổi; sau sửa, Generate lại.
Automatic: lựa chọn của người dùng cho phép chạy đến export nếu đủ tài nguyên.
EP001 legacy vẫn cần approval.json gắn đúng episode hash như trước.
EP001 legacy chỉ ghi approval.json sau câu trả lời rõ ràng; dashboard ghi nhận
phê duyệt thao tác trong UI hoặc lựa chọn Automatic, gắn hash nội dung/preview.
Mỗi episode có script, storyboard, audio, SRT, metadata và nguồn/quyền tài nguyên.
Tạo truyện, nhân vật, artwork nguyên bản. Giữ thiết kế/ID nhất quán.
Không tải nhạc bảo hộ; MVP không cần nhạc. Không clone giọng khi thiếu đồng ý.
Voice preset chỉ dùng khi bằng chứng quyền thương mại được lưu trong docs.

## Kiểm chứng

Render nháp trước final. Xem frame đầu/cuối, từng scene, strip chuyển động.
Dùng ffprobe kiểm tra codec, fps, resolution, duration; đo audio bằng FFmpeg.
Không tuyên bố nghe/xem video nếu chỉ kiểm tra ảnh và phép đo.
Ghi thời gian render, thông số, giới hạn QA. Không tự xuất bản YouTube.
Kiểm tra dashboard: npm run typecheck; npm run build:dashboard; npm run test:studio;
.venv/Scripts/python.exe -m unittest discover -s tools/tests -v.
Đọc README.md, docs/DASHBOARD-SPEC.md và docs/DASHBOARD-QA.md trước khi mở rộng.
