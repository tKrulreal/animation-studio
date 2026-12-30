# Trạng thái bàn giao — 2026-12-30

## Điều hành hiện tại

Theo yêu cầu mới nhất, dashboard thử nghiệm đã được gỡ; tiếp tục tạo/sửa video qua cuộc chat như ban đầu. Source, dependency và script của pipeline gốc được khôi phục từ `87d4dd8`; chỉnh sửa có sẵn của người dùng trong `src/compositions/Film.tsx` được giữ nguyên. Không thay model hoặc cấu hình đăng nhập toàn cục.

EP001, audio, approval, các MP4 gốc và thư viện CStack vẫn ở vị trí cũ. Các project/bản nháp/video của dashboard đã được lưu vào `archive/dashboard-retired.zip`, gồm bản xuất JSON của 8 project, 4 job, 3 asset và 91 event; có cả project EP001 nhập vào dashboard. Các tệp của ứng dụng và cache dashboard đã được đưa vào Thùng rác để có thể khôi phục. Chi tiết ở `archive/README.md`.

Kiểm tra sau khôi phục: typecheck đạt, 4 test pipeline gốc đạt, EP001 có 7 cảnh/17 câu/1043 frame và approval hợp lệ. Đã render và xem frame 530 từ `EP001-Final`; server Remotion cổng 3000 hoạt động, dashboard cổng 3210 đã dừng. SHA256 của episode/timing/approval và hai bản `final.mp4`, `final-sfx-v2.mp4` khớp snapshot trước khi dọn. Chỉnh sửa có sẵn của `Film.tsx` giữ nguyên từng byte. `npm prune --offline` gỡ 12 package thừa, package/lock trở về đúng bản gốc. Không render lại hay ghi đè MP4 gốc.

Phần dưới ghi lại kết quả sản xuất EP001 trước khi thử dashboard.

Phase 0 và video thử nghiệm Phase 1 đã hoàn thành: storyboard được duyệt, audio local, phụ đề, rig, bản preview và MP4 diễn hoạt đầy đủ. Thông số kết quả cuối ở output/ep001/qa-final.json và final-resources.json. Dừng để người dùng đánh giá, chưa triển khai Phase 2.

## Môi trường và phạm vi

Workspace độc lập D:\Animation-Studio. Git/Node/npm/Python/uv/FFmpeg/GPU đã có trên máy, không cài global. Node 24.18.0, npm 12.0.0, Python 3.11.9, FFmpeg 9.1, RTX 4060 Laptop 8188 MiB. Phiên bản/driver chi tiết trong environment.json.

Ổ D ban đầu còn 39,13 GiB; sau cài và render nháp còn khoảng 37,04 GiB. Không sửa PeakCut/YouTube-AI. HF_HOME trước đó trỏ D:\huggingface-cache; chỉ ghi đè biến môi trường trong tiến trình của dự án, không sửa thiết lập user/system.

Đã đọc README/license/script dùng thực tế của CStack và VieNeu, hướng dẫn Remotion chính thức. Ba repo được clone/pin commit trong provenance.json, loại _vendor khỏi Git. Chỉ cài 3 skill CStack yêu cầu, cùng các skill Remotion liên quan. Không cài video-edit hoặc workflow repo phụ.

## Model/TTS

Tái sử dụng toàn bộ VieNeu v3 Turbo và MOSS Nano ONNX có sẵn trong D:\ai-models\tts. Check SHA256 đủ 20 file theo inventory đạt. Không tải model mới, không cài torch/CUDA/ASR/alignment.

VieNeu SDK 3.9.2, ONNX Runtime 1.32.0, CPU fp32, 6 threads. 17 đoạn thoại, tổng audio có tiếng khoảng 28,257 giây; inference ghi nhận khoảng 54,14 giây, không bao gồm toàn bộ thời gian nạp SDK/model. RTF khoảng 1,92 trên lần chạy này; chưa benchmark GPU vì tập ngắn đã chạy được ổn định.

Cache theo lời thoại/giọng/provider/model+codec revision/seed. Các câu riêng biệt được đo WAV thật, khớp phụ đề theo câu. Không gọi đó là alignment theo từ. Voice presets có bằng chứng quyền thương mại trong model card được lưu ở docs/vieneu-model-card.md; không clone người thật.

## Nội dung và diễn hoạt

EP001 “Chia bánh mì cho công bằng”, truyện hư cấu nguyên bản, 7 cảnh, 2 nhân vật Tí/Bông. Người dùng đã trả lời rõ ràng “Duyệt, tiếp tục dựng và render video hoàn chỉnh”; approval.json lưu hash dữ liệu episode.

CStack camera/parallax dùng lại trực tiếp; contact board chuyển thể từ board.py; quy trình audio trước hình, frame review và asset-library được giữ. Root, nhân vật, bối cảnh, hành động và giao diện provider được viết theo brief vì template không chứa sẵn bộ phim nhân vật này.

Nhân vật đo bằng thước, tách phần bánh, chuyền/gắp nhân, nghiêng cân, phản ứng, dọn cân, ghép bánh và thử cắn. Có chớp mắt, chuyển biểu cảm, tay IK, khẩu hình theo envelope audio của riêng nhân vật, camera cận nhẹ. Khẩu hình chưa theo phoneme, hoạt cảnh vẫn là cut-out đơn giản.

Đã xem frame trên timeline Studio, contact sheet từng cảnh và strip 30 frame ở đoạn gắp nhân. Một reviewer không đọc script đã suy ra toàn bộ mạch truyện qua frame không lời thoại; nhận xét về nguyên nhân nhân rời bánh, đạo cụ biến mất và tay giữ bánh đã được xử lý trong preview sau.

## Các lỗi đã giải quyết

- Tiêu đề đầu đè dòng chú thích: tách vị trí, bỏ dòng phụ trong final.
- SDK không forward codec_dir: adapter constructor cục bộ, không sửa upstream/model/cache dùng chung.
- Một số nhãn nhỏ bị chật: tính chiều rộng theo chữ, giảm font.
- Vỏ bánh giống bát: đổi silhouette vỏ/ruột và thêm vạch vỏ nướng.
- Thước/gôm biến mất sau cảnh cân: thêm động tác dọn và giữ đạo cụ ở mép bàn.
- Output thử JPEG mang full-range yuvj420p: dùng PNG + BT.709 khi render preview/final để ra yuv420p chuẩn.
- Mux WAV mono ban đầu làm loudness thấp hơn preview Remotion: duplicate mono trực tiếp sang stereo trước gain tĩnh, đo lại -17,88 LUFS / -2,00 dBTP.
- Đồng hồ nền chạm dấu hỏi tiêu đề: dịch đồng hồ sang phải, kiểm tra frame 0 rồi render lại.

## Kiểm tra và giới hạn

TypeScript typecheck đạt. 4 bài kiểm tra có dữ liệu WAV thật đạt: timing/caption, từ chối thoại overlap, phụ đề cũ và approval cũ. Model hash đạt. Preview và final đều qua ffprobe và giải mã toàn bộ không lỗi: preview 540x960, final 1080x1920, cùng 30fps/1043 frame, H.264 + AAC stereo 48kHz, yuv420p/BT.709 limited range. Final dài 34,766667 giây, khoảng 5,40 MB. Blackdetect không ghi nhận đoạn đen ở ngưỡng pixel 0,10/duration 0,05 giây.

Preview dựng để review mất 77,7 giây, cả wrapper khoảng 79,5 giây; peak working set khoảng 1,45 GB. Bản final sau sửa đồng hồ mất 163,3 giây, wrapper 165,76 giây; peak tổng working set cây tiến trình 2,16 GB, private 1,95 GB. Đây là lấy mẫu, shared pages có thể tính lặp. GPU không được đo, SVG dùng đường render mặc định. File preview bàn giao được downscale từ final bằng FFmpeg để khớp đúng bản hình cuối.

Không tuyên bố đã nghe đầy đủ và kiểm chứng phát âm từng câu. Âm thanh được đo loudness/true peak; người dùng cần nghe và đánh giá sự tự nhiên/phát âm trước đăng. Chưa kiểm tra upload thực tế lên ứng dụng Shorts; vùng chữ và mặt được bố trí bảo thủ, chưa phải bảo đảm mọi giao diện thiết bị.

Video mẫu YouTube không truy cập được bằng web tool, nên không có phân tích đối chiếu playback. Không lấy media từ đó. Chưa thêm nhạc/SFX, chưa có dashboard, chưa đăng YouTube, chưa triển khai Phase 2.

## File và thao tác tiếp theo

Mở output/ep001/final.mp4 hoặc preview.mp4. Kịch bản/storyboard/WAV/SRT/title-description trong episodes/ep001. Cách chạy lại ở README.md, quy định lâu dài ở AGENTS.md, lộ trình ở ROADMAP.md.

Thư viện CStack local đã có preview artwork và snapshot rig Tí/Bông; delivery ep001/final được ghi kèm version/hash, catalog không có failure. Snapshot chưa được thử cài độc lập trên một môi trường mới; catalog có warning rõ ràng về việc chưa validate standalone. Engine đã được kiểm tra trong dự án. Hoàn thiện bundle độc lập thuộc Phase 2. Chưa kiểm thử Setup.ps1 trên một máy Windows sạch.

Dừng sau khi giao video thử nghiệm; chờ người dùng đánh giá nội dung, hình, chuyển động và giọng trước mở rộng.
