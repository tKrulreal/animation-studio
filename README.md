# AI Animation Studio

Ứng dụng sản xuất animation tiếng Việt chạy local trên Windows. Dashboard React → Codex CLI tạo JSON kịch bản/storyboard → VieNeu ONNX tạo thoại → Remotion dựng hình → FFmpeg mix, kiểm tra và xuất MP4. Pipeline EP001 cũ vẫn dùng được.

## Sử dụng dashboard hằng ngày

1. Nhấn đúp **start-studio.bat**. Mở [Animation Studio](http://127.0.0.1:3210).
2. Chọn **Video mới**, nhập ý tưởng hoặc kịch bản.
3. Chọn style, thời lượng mục tiêu, tỷ lệ, giọng, phụ đề và các lớp âm thanh.
4. Chọn **Automatic** để chạy đến MP4 hoặc **Assisted** để duyệt storyboard và preview trong dashboard. Nhấn **Generate**.
5. Khi hoàn thành, **Tải MP4 hoàn chỉnh**, tải SRT hoặc **Mở thư mục output**.

Tab **Storyboard** cho sửa lời thoại, đạo cụ, hành động, biểu cảm, camera, chuyển cảnh, ảnh nền và SFX từng cảnh. **Tạo lại cảnh bằng Codex** chỉ thay cảnh được chọn. **Thư viện** nhập ảnh/âm thanh và ghi nguồn, quyền sử dụng. **Hàng đợi** hiển thị tiến độ, lỗi, hủy và tiếp tục từ checkpoint.

Đổi project sẽ lưu nội dung đang sửa; nếu dữ liệu không hợp lệ, Studio báo lỗi để bạn sửa trước. Nếu sửa project đang chờ duyệt preview, nhấn Generate để dựng preview mới rồi mới duyệt.

**stop-studio.bat** dừng server và tiến trình con. Đóng tab không tự dừng server. Nếu bị ngắt điện/đóng tiến trình, mở lại rồi bấm **Tiếp tục** ở tác vụ bị gián đoạn. Sau khi khởi động lại backend, tải lại trang nếu tab cũ báo lỗi phiên.

Cần Node **24+**, npm, Codex CLI chính thức, FFmpeg/ffprobe và môi trường Python/model local đã cài. Khi server đang chạy, launcher dùng lại server hiện có. Sau sửa source, dừng/mở lại để build dashboard mới.

## Codex và tài khoản ChatGPT

Backend dùng [Codex CLI chính thức ở chế độ non-interactive](https://developers.openai.com/codex/noninteractive), không gọi một API tự mô phỏng từ cookie. Kiểm tra bằng `codex login status`; nếu cần, chạy `codex login` và tự đăng nhập trong trình duyệt. [Hướng dẫn xác thực chính thức](https://developers.openai.com/codex/auth).

CLI được ép đăng nhập ChatGPT; loại bỏ biến API key/endpoint khỏi môi trường child. Không có fallback thanh toán API. Phiên Plus đang có đã tạo thành công JSON kịch bản và tạo lại một cảnh thực tế. Hạn mức Codex vẫn áp dụng; hết hạn mức sẽ dừng, giữ checkpoint để tiếp tục. Không có cam kết chạy vô hạn hay quyền tạo ảnh/nhạc/video hosted từ Plus.

Mỗi lần AI chỉ nhận brief, schema, nhân vật và đạo cụ đã đăng ký. Không đọc lại toàn repo hoặc sinh lại source. CLI read-only, ephemeral, shell tool tắt, không web search/subagent, không lưu raw reasoning/token. Backend chỉ chạy lệnh cố định với tham số tách riêng. Không thay đổi cấu hình Codex global.

## Tính năng và giới hạn bản 0.2

| Phần | Trạng thái |
|---|---|
| Dashboard, project, storyboard, scene editor, hàng đợi, log, resume/cancel | Đã triển khai; dữ liệu SQLite local |
| Player, preview, H.264/AAC MP4, SRT, metadata, technical QA | Đã chạy thực tế |
| 2D Cartoon, Paper Cutout, 2.5D Storytelling | Template SVG đã triển khai; 2.5D là nhiều lớp/parallax, không phải model 3D |
| Comic Book, Motion Graphics, Oil Painting, Watercolor, Anime, 3D Cartoon | Chưa triển khai, hiển thị đúng trong UI |
| Nhân vật | Tí/Bông nguyên bản, dùng chung rig; chưa có trình tạo rig nhân vật tùy ý |
| Hành động/đạo cụ | 5 hành động và 10 đạo cụ; chưa thể diễn mọi nội dung tưởng tượng như AI video tự do |
| Ngôn ngữ/voice | Tiếng Việt, 3 preset dẫn chuyện; thoại Tí/Bông có preset riêng; chưa có TTS đa ngôn ngữ |
| Audio | Voice/SFX/music độc lập, gain/fade/loop, ducking nhạc theo thoại, static loudness master/peak guard |
| Nhạc nền | Chỉ file do người dùng nhập có quyền; chưa có nhạc mặc định hoặc provider tạo nhạc |
| Ảnh | Nhập local có quyền; interface provider đã có, ComfyUI/API chưa triển khai |
| Thời lượng | Mục tiêu 15–90 giây; timing cuối từ WAV. Kịch bản ngắn có thể ra video ngắn hơn mục tiêu |
| QA | Codec/fps/kích thước/thời lượng/loudness/true peak tự động; tính hấp dẫn và độ tự nhiên cần người xem/nghe lại |
| Sử dụng | Một người, localhost; chưa có tài khoản nhiều người, phân quyền mạng, timeline kéo thả, auto-upload YouTube |

Các cảnh dựng theo hành động/đạo cụ/camera đã chọn. Mô tả hình ảnh là nội dung storyboard để duyệt/hướng dẫn Codex; nó không tự sinh artwork hoặc chuyển động hoàn toàn mới. Lời kịch bản do AI chia cảnh cần được kiểm tra lại trước xuất bản.

## Kiến trúc và dữ liệu dashboard

- `dashboard/`: UI React, Vite; [Remotion Player](https://www.remotion.dev/docs/player) dùng cùng `src/studio/StudioFilm.tsx` với renderer.
- `studio/server.mjs`: HTTP loopback 3210, Host/Origin/CSRF, upload/stream MP4, mở Explorer.
- `studio/store.mjs`: `node:sqlite`, project/job/event/asset; `studio-data/studio.sqlite` tách khỏi SQLite CStack.
- `studio/runner.mjs`: job tuần tự và checkpoint Script → Assets → Voice → Subtitles → Sound → Preview → Render → QC → Export.
- `studio/codex.mjs`: official CLI, structured JSON và cache; `shared/styles.json`, `shared/characters.json` là registry.
- `tools/prepare_episode.py`: giữ pipeline EP001, mở rộng cho ID project hợp lệ; TTS cache từng câu/model revision.
- `tools/studio_audio.py`: 48kHz stereo, ba lớp; nhạc/SFX nhập không được tải từ URL ngoài.
- `episodes/p-<uuid>/`: kịch bản/storyboard JSON/Markdown, timing WAV/SRT, audio plan/report, approvals/checkpoints, film.json.
- `public/episodes/p-<uuid>/`: audio local có version; `public/assets/imported/`: asset bất biến và nguồn/quyền trong DB.
- `output/p-<uuid>/`: preview/final, still từng cảnh, render metrics, SRT, QA và metadata quyền tài nguyên.

Cache script theo nội dung; TTS theo câu; audio theo settings/cue; picture tách khỏi mix; bundle theo fingerprint source. Mỗi render đồng bộ media cần dùng vào bundle/public, tránh thiếu ảnh mới trên Windows. Chỉ một tác vụ nặng chạy một lúc, renderer concurrency 2, VieNeu CPU 6 threads. Không tải thêm model hoặc cài CUDA.

Backup khi server đã dừng: `studio-data/`, `episodes/`, `public/episodes/`, `public/assets/imported/` và `output/`. Các thư mục runtime không commit để tránh đưa audio, dữ liệu project và file lớn vào Git. Model luôn nằm ở `D:\ai-models`.

Kiểm tra bổ sung:

```powershell
. .\tools\Environment.ps1
npm run typecheck
npm run build:dashboard
npm run test:studio
.venv\Scripts\python.exe -m unittest discover -s tools/tests -v
```

Các kết quả thực tế và những phần chưa kiểm tra: [docs/DASHBOARD-QA.md](docs/DASHBOARD-QA.md).

## Pipeline EP001 trước dashboard

MVP có EP001 **Chia bánh mì cho công bằng**, 2 nhân vật nguyên bản Tí/Bông, 7 cảnh, 34,77 giây. Người dùng đã duyệt storyboard; trạng thái và kết quả chạy thực tế ở [docs/STATUS.md](docs/STATUS.md).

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

EP001 giữ nguyên để so sánh/regression. Dashboard 0.2 bổ sung job tuần tự nhưng không tự đăng YouTube. Dùng Codex qua đăng nhập chính thức khác với thanh toán OpenAI API; dashboard không dùng API key. Giấy phép các thư viện/model giữ ở docs/LICENSES.md.
