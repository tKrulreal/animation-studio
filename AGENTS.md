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
Không API trả phí, subscription, dashboard, ComfyUI, model tạo video nặng hoặc auto-upload.
Không lấy cookie/session token ChatGPT để mô phỏng API. Codex tương tác là bộ điều hành.

Người dùng đã yêu cầu gỡ dashboard và quay về điều hành qua cuộc chat.
Nhận brief, viết/duyệt kịch bản và storyboard, dựng, review, sửa và bàn giao tại đây.
Giữ đầy đủ workflow từ các skill của pipeline gốc; chất lượng EP001 là mốc tham chiếu.
Thiết kế hình ảnh và diễn hoạt theo từng câu chuyện, dùng lại rig/camera/asset phù hợp.
Đọc docs/creative-profile.md và docs/feedback-ep001.md khi bắt đầu video mới.
Dữ liệu sáng tạo của dashboard đã nghỉ dùng được lưu trong archive/dashboard-retired.zip.

## Sản xuất

Mặc định tiếng Việt, 1080x1920, 30fps, 30–60 giây, H.264/AAC.
Episode nằm trong episodes/<id>; JSON là nguồn nội dung. Timing cuối từ WAV thực tế.
Phụ đề theo câu thu riêng; không gọi là alignment từng từ nếu chưa đo alignment.
Storyboard/animatic phải được người dùng duyệt trước full animation/final export.
Lưu việc duyệt vào episode approval.json chỉ sau câu trả lời rõ ràng của người dùng.
Mỗi episode có script, storyboard, audio, SRT, metadata và nguồn/quyền tài nguyên.
Tạo truyện, nhân vật, artwork nguyên bản. Giữ thiết kế/ID nhất quán.
Không tải nhạc bảo hộ; MVP không cần nhạc. Không clone giọng khi thiếu đồng ý.
Voice preset chỉ dùng khi bằng chứng quyền thương mại được lưu trong docs.

## Kiểm chứng

Render nháp trước final. Xem frame đầu/cuối, từng scene, strip chuyển động.
Dùng ffprobe kiểm tra codec, fps, resolution, duration; đo audio bằng FFmpeg.
Không tuyên bố nghe/xem video nếu chỉ kiểm tra ảnh và phép đo.
Ghi thời gian render, thông số, giới hạn QA. Dừng sau video thử nghiệm để người dùng đánh giá.
