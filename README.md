# AI Animation Studio

Studio hoạt hình kể chuyện tiếng Việt chạy local: Codex điều hành → CStack chuẩn bị nội dung/storyboard → VieNeu ONNX tạo thoại → Remotion dựng hình → FFmpeg kiểm tra/xuất file.

MVP có EP001 **Chia bánh mì cho công bằng**, 2 nhân vật nguyên bản Tí/Bông, 7 cảnh, 34,77 giây. Người dùng đã duyệt storyboard; trạng thái và kết quả chạy thực tế ở [docs/STATUS.md](docs/STATUS.md).

**Điều hành qua cuộc chat:** gửi yêu cầu tạo hoặc sửa video cho Codex ngay trong hội thoại. Codex dùng các skill/pipeline gốc để chuẩn bị kịch bản và storyboard, nhận duyệt, dựng chuyển động, xử lý âm thanh và kiểm tra trước khi bàn giao MP4. Remotion Studio dùng để xem timeline và preview.

Dashboard thử nghiệm đã được gỡ theo yêu cầu. EP001, các video đã xuất, model và thư viện tài nguyên gốc được giữ lại. Các bản nháp/video phát sinh từ dashboard nằm trong [gói lưu trữ](archive/dashboard-retired.zip); nội dung và cách đọc ở [archive/README.md](archive/README.md).

## Mở và sử dụng

Chạy trong PowerShell:

```powershell
cd D:\Animation-Studio
.\tools\Start-Studio.ps1
```

Mở http://localhost:3000/EP001-Final để xem animation; storyboard ở http://localhost:3000/EP001-Storyboard. Studio tự mở bằng trình duyệt mặc định khi chạy script. Nếu đã chạy sẽ dùng phiên đang có.

```powershell
# Tạo lại audio/timing; lời thoại không đổi sẽ dùng cache
.\tools\Prepare-Episode.ps1
# Bảng 7 khung hình
.\tools\Render-Episode.ps1 -Mode board
# MP4 storyboard có audio/phụ đề, 540x960
.\tools\Render-Episode.ps1 -Mode animatic
# Chỉ sau khi người dùng duyệt storyboard và đã có EP001-Final
.\tools\Render-Episode.ps1 -Mode preview
.\tools\Render-Episode.ps1 -Mode final
# Bản so sánh thêm SFX local, giữ nguyên bản hình final
.\tools\Add-SoundEffects.ps1
```

`animatic.mp4` là keyframe theo thời lượng giọng đọc, dùng để duyệt truyện/thiết kế/nhịp. `preview.mp4` và `final.mp4` có diễn hoạt tay, chuyển đạo cụ, cân chao, ghép bánh, biểu cảm, miệng theo envelope audio và camera. Bản final được mux trực tiếp từ WAV gốc với gain tĩnh có giới hạn true peak, không nén lại thoại từ bản preview.

`final-sfx-v2.mp4` / `preview-sfx-v2.mp4` là phiên bản thêm hiệu ứng âm thanh nguyên bản tổng hợp local. Cue theo cùng mốc frame/utterance của animation ở `episodes/ep001/sound-design.json`; bản v1 giữ lại để so sánh. Script chỉ mix/mux audio, kiểm tra hash stream hình không đổi. Chưa thêm nhạc nền. Sau khi thay kịch bản/animation cần render lại final trước khi chạy bước này.

Không tự tạo `approval.json` để vượt bước duyệt. Người dùng xác nhận trong hội thoại, Codex mới ghi nhận duyệt gắn với dữ liệu episode.

## Tệp quan trọng

- `episodes/ep001/episode.json`: kịch bản và storyboard có cấu trúc; chỉnh nội dung tại đây.
- `episodes/ep001/timing.json`: được sinh từ thời lượng WAV thực tế, có segment/envelope/caption.
- `episodes/ep001/narration.wav`, `captions.srt`, `metadata.json`: thoại, phụ đề và gợi ý xuất bản.
- `public/episodes/ep001/audio/`: WAV từng câu dùng khi render.
- `src/characters/Student.tsx`: rig dùng chung cho Tí/Bông, tay IK.
- `src/kit/camera.tsx`: camera/parallax của CStack, giữ giấy phép MIT.
- `output/ep001/`: storyboard, MP4 preview/final và báo cáo QA/render.
- `.agents/skills/`: ba skill CStack và các skill Remotion liên quan, chỉ ở dự án.
- `_vendor/`: bản upstream đã kiểm tra, không commit vào repo chính.
- `public/assets/library/`: SQLite asset-library của CStack, chỉ trong dự án này.

## Cài lại

Cần Git, Node/npm, Python 3.11, uv, FFmpeg/ffprobe trong PATH. Máy hiện có sẵn các công cụ này.

```powershell
.\tools\Setup.ps1
```

Script dùng package-lock.json và docs/python-lock.txt, đặt cache/TEMP trong dự án, không cài global. Remotion tải trình duyệt render chính thức vào `node_modules/.remotion/`, khoảng 132 MB nén trong lần chạy đầu. Không dùng dịch vụ cloud.

Model **luôn** ở `D:\ai-models`. Script kiểm tra model sẵn có theo inventory/hash; thiếu file sẽ dừng. Không có cơ chế âm thầm tải model. Tham khảo `docs/provenance.json` và `docs/LICENSES.md` để phục hồi đúng revision.

## Voice, timing và tài nguyên

VieNeu-TTS 3.9.2, ONNX CPU fp32, 6 threads; tái sử dụng model/codec có sẵn. Không cài torch/CUDA cho MVP. Provider interface ở `tools/tts_provider.py`. Có một adapter nhỏ truyền codec local vào constructor engine vì SDK chưa chuyển tiếp tham số này; không sửa upstream/model.

Mỗi phụ đề là một đơn vị lời thoại được TTS tạo riêng và đo độ dài WAV. Đây là đồng bộ theo câu; chưa phải word alignment hoặc lip sync theo phoneme. Không cần tải model ASR/alignment. Cache theo text, voice, provider, model revision và seed. Thay một câu chỉ tạo lại câu đó.

Không sử dụng nhạc, SFX, ảnh hoặc nhân vật lấy từ kênh mẫu. Artwork SVG và câu chuyện nguyên bản; font Arial có sẵn trên Windows, không phân phối font kèm dự án. Giữ các attribution trong `tools/licenses/`.

## Kiểm tra

```powershell
. .\tools\Environment.ps1
npm run typecheck
.venv\Scripts\python.exe -m unittest discover -s tools/tests -v
.venv\Scripts\python.exe tools/validate_episode.py ep001
```

Đầu ra hoàn chỉnh dự kiến 1080x1920, 30fps, MP4 H.264/yuv420p + AAC. Preview ở nửa độ phân giải. Đo loudness và dùng ffprobe; kiểm tra hình ảnh bằng keyframe, strip chuyển động và frame cuối. Cần người dùng nghe lại độ tự nhiên/phát âm và xem chuyển động trước khi xuất bản.

MVP dừng sau video đầu để đánh giá. Chưa có dashboard, batch production hoặc tự đăng YouTube. ChatGPT Plus không được xem là API/billing cho code chạy tự động.
