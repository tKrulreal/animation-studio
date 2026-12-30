# Thiết kế MVP theo yêu cầu đã giao

Mục tiêu: sản xuất một phim hoạt hình Việt nguyên bản 30–60 giây, phù hợp xem trên điện thoại, dùng code và xử lý local để tái sử dụng công nghệ trong các tập sau.

Luồng: Codex tương tác viết idea/script/storyboard → JSON episode → TTS provider local → WAV cache theo câu → timing/SRT → component Remotion → kiểm tra storyboard → người dùng duyệt → diễn hoạt → preview → QA → final.

CStack không có sẵn một bộ phim nhân vật dùng ngay. Template `remotion-film` chứa lib timing, camera, kiểm tra frame và audio; README nêu rõ Root, film shell, scenes/artwork được viết theo dự án. MVP tái sử dụng camera/parallax nguyên bản, quy trình audio-first, contact board và asset-library. Không dùng `align.py` vì nó kéo thêm ASR; tách câu TTS cho timing đo được mà không thêm model.

Cut-out SVG được chọn vì đúng phong cách đã yêu cầu, tiết kiệm VRAM, dễ tạo rig nhất quán. Hai nhân vật chia sẻ cùng rig với hai look; tay IK giúp giữ hình học khi chuyển đạo cụ. Camera kit tạo lớp xa/gần; animation cuối phải diễn hành động có nguyên nhân, không chỉ zoom ảnh.

JSON gốc giữ đủ trường scene_id, narration, dialogue, character_id, character_expression, character_action, background_id, props, camera, transition, audio_cues, duration. `duration:null` nghĩa là chờ audio; prepare sinh duration chính xác trong timing.json và tuyệt đối không dùng ước lượng số từ làm timing cuối.

Trình duyệt/FFmpeg render ở local. Không web dashboard, API video, API LLM, music generation, ComfyUI hoặc subscription. Remotion pin cùng version cho mọi package; Node render concurrency=3 để giới hạn RAM. VieNeu CPU fp32 threads=6, chưa benchmark GPU vì audio thử đã hoàn thành đủ nhanh cho một tập.

Quyền duyệt: theo mục 17 của brief, người dùng xem storyboard trước phim đầy đủ. MP4 storyboard chỉ để duyệt nhịp/thiết kế, không được gọi là final. Không suy ra đồng ý từ thời gian chờ. Dữ liệu duyệt phải gắn hash episode hiện tại.

Giới hạn: phụ đề theo câu, khẩu hình envelope chứ chưa phoneme; voice vẫn cần nghe kiểm tra; vùng tránh UI Shorts là bố cục bảo thủ của dự án, giao diện có thể đổi theo thiết bị. Không giả định quyền thương mại giọng chỉ từ license code; giữ model card có xác nhận cho preset.
