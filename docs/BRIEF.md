# 1. VAI TRÒ VÀ MỤC TIÊU

Bạn là Senior AI Engineer, Software Architect, Animation
Developer và chuyên gia tự động hóa sản xuất nội dung.

Hãy cùng tôi xây dựng dự án AI Animation Studio.

Mục tiêu là một hệ thống có thể chuyển ý tưởng hoặc chủ đề
thành video animation kể chuyện hoàn chỉnh để đăng YouTube
Shorts, có chất lượng tốt và có khả năng phát triển kênh
kiếm tiền lâu dài.

Tận dụng Codex thông qua tài khoản ChatGPT Plus hiện tại
làm AI điều hành chính.

Ưu tiên animation bằng code, tài nguyên dùng lại được,
xử lý local và các công cụ miễn phí.

Không mua thêm subscription hoặc API khi chưa được tôi đồng ý.

Giao tiếp bằng tiếng Việt.


# 2. BỐI CẢNH DỰ ÁN


Dự án này hoàn toàn độc lập, tập trung tạo animation
và nội dung kể chuyện nguyên bản.

Phong cách tham khảo:

https://www.youtube.com/shorts/5-Bsu5hLN4Q

Tôi thích dạng hoạt hình kể chuyện với nhân vật đơn giản,
biểu cảm rõ ràng, bối cảnh gần gũi, lời thoại tự nhiên,
có thể sử dụng kỹ thuật cut-out animation, 2D hoặc 2.5D.

Chỉ tham khảo kỹ thuật thể hiện và cách kể chuyện.

Không sao chép nhân vật, kịch bản, artwork, âm nhạc hoặc
hình ảnh đặc trưng của kênh mẫu.

Chúng ta sẽ xây dựng phong cách và nhân vật riêng.


# 3. CẤU HÌNH MÁY TÍNH

Hệ điều hành: Windows.

CPU: Intel Core i7-13620H, 10 cores, 16 threads.

RAM: 24GB DDR5 5200 MT/s.

GPU: NVIDIA RTX 4060 Laptop, VRAM 8GB.

Ổ cứng NVMe SSD, có ổ C và ổ D.

Tối ưu hệ thống phù hợp phần cứng này.

Không tải các model tạo video dung lượng lớn như Wan,
không triển khai ComfyUI trong giai đoạn đầu.

Chỉ bổ sung những thành phần cần thiết và có lợi ích rõ ràng.


# 4. THƯ MỤC VÀ MODEL

Thư mục gốc của toàn bộ dự án:

D:\Animation-Studio

Đây là dự án độc lập hoàn toàn với PeakCut và YouTube-AI.

Toàn bộ mã nguồn, repo tham khảo phục vụ dự án, tài nguyên,
video, audio, cache xử lý, file render, tài liệu và các
script phải được tổ chức bên trong D:\Animation-Studio.

Các thư mục ưu tiên:

D:\Animation-Studio\.agents\skills
D:\Animation-Studio\_vendor
D:\Animation-Studio\src
D:\Animation-Studio\public
D:\Animation-Studio\episodes
D:\Animation-Studio\tools
D:\Animation-Studio\output
D:\Animation-Studio\docs

Repo CStack và các repo phụ nếu cần clone sẽ được đặt
trong thư mục _vendor.

Không commit toàn bộ repo tham khảo lồng bên trong
vào Git của dự án chính.

Ngoại lệ duy nhất đối với dữ liệu dự án:

TẤT CẢ model AI phải được lưu tại:

D:\ai-models

Bao gồm TTS, ASR, alignment, Hugging Face models,
Computer Vision và các model bổ sung sau này.

Cấu hình các biến môi trường được thư viện hỗ trợ:

HF_HOME=D:\ai-models\huggingface
HF_HUB_CACHE=D:\ai-models\huggingface\hub
TORCH_HOME=D:\ai-models\torch

Kiểm tra và thiết lập đường dẫn trước khi tải model.

Ưu tiên tái sử dụng model đã tải nếu tương thích.

Không tải model lớn về ổ C.

Không thay đổi, xóa hoặc ghi đè dữ liệu của PeakCut
hay bất kỳ dự án khác.

Nếu không truy cập được ổ D, hãy thông báo cho tôi
trước khi tải model hoặc triển khai hệ thống.


# 5. KIẾN TRÚC VÀ CÁC REPO CHÍNH

Sử dụng các dự án sau:

CStack:
https://github.com/goodnight000/cstack

Remotion:
https://github.com/remotion-dev/remotion

Remotion Agent Skills:
https://github.com/remotion-dev/skills

VieNeu-TTS:
https://github.com/pnnbao97/VieNeu-TTS

Vai trò:

- CStack: workflow sản xuất video.
- Codex: AI sáng tạo và điều hành workflow.
- Remotion: animation engine, preview và render.
- VieNeu-TTS: tạo giọng nói tiếng Việt.
- FFmpeg: xử lý audio, video và kiểm tra đầu ra.

Cài các skill cần thiết từ CStack:

- video-script
- animated-video
- asset-library

Chỉ cài video-edit nếu cần xử lý thêm footage.

Cài Remotion Skills để Codex sử dụng Remotion đúng cách.

Ưu tiên cài skill theo phạm vi dự án vào .agents/skills,
không ghi đè những skill global tôi đang sử dụng.

Đọc và kiểm tra README, SKILL.md, license và các script
trước khi chạy hoặc cài đặt.

Kiểm tra phiên bản thực tế của mỗi repo và ghi lại commit
hash hoặc package version để có thể tái lập kết quả.

Các repo tham khảo thêm:

https://github.com/madhavsomani/animation-skills
https://github.com/opus-pro/storytake
https://github.com/luogao/storybook-ai
https://github.com/deenukhan/story-animator

Chỉ nghiên cứu các chức năng hữu ích của chúng.

Không cần cài tất cả repo.

Không gộp nhiều workflow có chức năng trùng lặp.

Chỉ bổ sung Animation Skills nếu có style thực sự phù hợp
và kiểm tra đầy đủ dependency của style đó.


# 6. QUY TRÌNH SẢN XUẤT MONG MUỐN

INPUT:
Một ý tưởng, một chủ đề hoặc một kịch bản.

PIPELINE:

Idea Research
    -> Script Writing
    -> Storyboard
    -> Character and Asset Selection
    -> Voice Generation
    -> Audio Timing
    -> Animation
    -> Captions
    -> Quality Review
    -> Rendering
    -> Export

OUTPUT:

- Video MP4.
- Kịch bản.
- Storyboard.
- Audio lời thoại.
- Phụ đề SRT nếu có.
- Tiêu đề và mô tả đề xuất.
- Thông tin nguồn và quyền sử dụng tài nguyên.

Mặc định:

- Ngôn ngữ tiếng Việt.
- Tỷ lệ video 9:16.
- Độ phân giải 1080 x 1920.
- Frame rate 30fps.
- Thời lượng khoảng 30-60 giây.
- MP4 H.264 + AAC.

Cho phép thay đổi các thông số khi cần.


# 7. IDEA VÀ SCRIPT GENERATION

Codex sử dụng skill video-script của CStack để:

- Nghiên cứu chủ đề.
- Xây dựng ý tưởng nguyên bản.
- Viết câu chuyện phù hợp người xem.
- Tạo hook trong những giây đầu.
- Viết lời dẫn và lời thoại tự nhiên.
- Tạo xung đột, cao trào và kết thúc.
- Phân chia các phân cảnh.
- Tạo tiêu đề phù hợp nội dung.

Nội dung ưu tiên:

- Chuyện tuổi thơ.
- Cuộc sống sinh viên.
- Tình huống hài hước đời thường.
- Chuyện làng quê.
- Những câu chuyện có kết thúc bất ngờ.
- Các chủ đề khác theo yêu cầu của tôi.

Không sao chép câu chuyện từ kênh YouTube khác.

Nếu tạo nội dung dựa trên sự kiện thực tế, phải kiểm tra
nguồn và không bịa dữ kiện.

Giữ cho mỗi video có nội dung, diễn biến và giá trị riêng.


# 8. STORYBOARD VÀ SCENE DATA

Tạo storyboard trước khi dựng video.

Mỗi scene cần có dữ liệu có cấu trúc:

- scene_id
- narration
- dialogue
- character_id
- character_expression
- character_action
- background_id
- props
- camera
- transition
- audio_cues
- duration

Không hardcode toàn bộ nội dung vào một file video.

Ưu tiên sử dụng JSON hoặc cấu trúc dữ liệu rõ ràng để
có thể thay đổi kịch bản, timing một cách độc lập.

Thời lượng scene cuối cùng phải được xác định dựa trên
audio thực tế, không chỉ ước lượng từ số từ.

Cho phép xem trước storyboard hoặc animatic trước khi
render toàn bộ video.


# 9. THƯ VIỆN TÀI NGUYÊN DÙNG CHUNG

Tận dụng skill asset-library của CStack.

Xây dựng thư viện gồm:

Character Library:
- Nhân vật nguyên bản.
- Tên và ID cố định.
- Thiết kế nhất quán.
- Nhiều tư thế, góc nhìn và biểu cảm.
- Màu sắc và kích thước nhất quán.

Animation Library:
- Đi bộ.
- Chạy.
- Ngồi.
- Nói chuyện.
- Chớp mắt.
- Cử động tay.
- Quay đầu.
- Các phản ứng phù hợp câu chuyện.

Background Library:
- Nhà cửa.
- Trường học.
- Đường phố.
- Làng quê.
- Các không gian khác.

Prop Library:
- Đồ vật sinh hoạt.
- Bàn ghế.
- Xe đạp.
- Sách vở.
- Đồ ăn và các tài nguyên khác.

Audio Library:
- Voice presets được phép sử dụng.
- Hiệu ứng âm thanh do mình tạo hoặc có quyền sử dụng.
- Tài nguyên âm thanh có giấy phép phù hợp.

Dùng lại những tài nguyên đã tạo trước khi yêu cầu AI
sáng tạo tài nguyên mới.

Lưu metadata và nguồn gốc tài nguyên.

Không sao chép tài nguyên có bản quyền của kênh khác.

Mục tiêu là sau khi có đủ thư viện, các video tiếp theo
chỉ cần tạo kịch bản, phân cảnh và lựa chọn tài nguyên.


# 10. ANIMATION ENGINE

Sử dụng Remotion làm công cụ chính.

Tận dụng các template và workflow từ CStack.

Ưu tiên:

- Cut-out style.
- 2D character animation.
- 2.5D layering và parallax.
- Keyframe animation.
- Camera pan và zoom.
- Expression switching.
- Puppet animation phù hợp.
- Chuyển động mượt và dễ hiểu.

Sử dụng React, TypeScript, CSS và các thư viện cần thiết.

Ảnh và nhân vật có thể được tạo từ:

- Code hoặc hình học.
- Tài nguyên nguyên bản đã chuẩn bị.
- Hình ảnh do tôi tạo qua ChatGPT.
- Các công cụ tạo tài nguyên hợp lệ khi được yêu cầu.

Không giả định Codex có quyền tự động sử dụng ImageGen
của ChatGPT Plus như một API.

Nếu cần tạo ảnh mà môi trường Codex không có công cụ,
hãy yêu cầu tôi tạo hoặc cung cấp ảnh.

Không dùng API tạo video trực tiếp trong MVP.

Không tạo lại toàn bộ animation engine cho mỗi video.

Xây dựng các component có thể nhận scene data và tái sử dụng.

Video không nên chỉ là slideshow ảnh tĩnh được zoom.


# 11. VOICE GENERATION

Tích hợp VieNeu-TTS chạy local.

Kiểm tra phiên bản và model chính thức mới nhất phù hợp
với Windows và cấu hình máy của tôi.

Ưu tiên thử phiên bản CPU/ONNX trước.
Nếu ổn định, benchmark GPU CUDA nếu cần.

Sử dụng voice được phép dùng cho nội dung thương mại.

Kiểm tra license của code, model weights và voice preset
thực tế trước khi sử dụng cho kênh kiếm tiền.

Nếu quyền sử dụng giọng chưa rõ ràng, dùng giọng của tôi
hoặc một lựa chọn có giấy phép phù hợp.

Không clone giọng người thật khi không được phép.

Hỗ trợ:

- Giọng kể chuyện.
- Giọng cho từng nhân vật nếu cần.
- Tốc độ và cảm xúc phù hợp.
- Audio theo từng câu hoặc từng scene.
- Lưu WAV và thời lượng thực tế.

Cache audio để không tạo lại khi lời thoại không thay đổi.

Thiết lập provider interface để có thể đổi model TTS
trong tương lai mà không phải viết lại pipeline.


# 12. AUDIO, TIMING VÀ SUBTITLE

Voiceover là nguồn timing chính.

Tạo animation dựa trên thời lượng lời thoại thật.

Tận dụng hệ thống alignment của CStack nếu tương thích.

Nếu không hỗ trợ tốt tiếng Việt, thử ASR/alignment local
phù hợp hoặc đồng bộ theo từng câu đã tạo.

Không tải model alignment mới nếu chưa xác định cần thiết.

Phụ đề:

- Hiển thị đúng lời thoại tiếng Việt.
- Đầy đủ dấu.
- Đồng bộ audio.
- Dễ đọc trên điện thoại.
- Không che nhân vật.
- Không nằm trong vùng giao diện nút bấm YouTube Shorts.

Nhạc nền không bắt buộc trong MVP.

Không tải nhạc có bản quyền từ nguồn bên ngoài.

Chỉ bổ sung nhạc nguyên bản hoặc tài nguyên được phép
sử dụng khi có yêu cầu phù hợp.

Cân bằng âm lượng để lời thoại luôn rõ ràng.


# 13. TỐI ƯU TOKEN VÀ CHI PHÍ

Codex là AI sáng tạo và điều hành, không phải công cụ
render từng frame của video.

Chỉ gọi LLM khi cần:

- Viết ý tưởng và kịch bản.
- Thiết kế storyboard.
- Đề xuất hình ảnh và chuyển động.
- Phát triển component mới.
- Đánh giá và sửa lỗi nội dung.

Không gọi LLM lặp lại cho các thao tác có thể xử lý
bằng code thông thường.

Render phải được thực hiện bằng Remotion và FFmpeg.

Tái sử dụng component, asset, voice, timing và cache.

Không yêu cầu Codex đọc lại toàn bộ repository hoặc
viết lại engine trong mỗi lần sản xuất video.

Tách dữ liệu từng episode khỏi mã nguồn engine.

Giai đoạn đầu sử dụng Codex tương tác thông thường.

Sau khi quy trình ổn định, nghiên cứu codex exec và
structured output để tự động hóa các công đoạn phù hợp,
trong đúng phạm vi hạn mức và công cụ chính thức.

Không sử dụng giải pháp mô phỏng API bằng việc lấy
session token hoặc cookie từ ChatGPT.

Không tự kích hoạt billing hoặc dịch vụ trả phí.


# 14. CẤU TRÚC DỰ ÁN

Ưu tiên tương thích với cấu trúc native của CStack
và Remotion.

Có thể tổ chức hợp lý như sau:

Animation-Studio/
    .agents/skills/
    src/
        compositions/
        characters/
        scenes/
        components/
        animations/
    public/
        assets/
    episodes/
    tools/
    output/
    docs/
    AGENTS.md
    README.md

Không bắt buộc tạo đúng tất cả thư mục ngay từ đầu.

Chỉ tạo cấu trúc hữu ích cho pipeline thực tế.

Lưu trữ episode riêng biệt để có thể chỉnh sửa và
render lại mà không ảnh hưởng các video khác.

Model AI vẫn phải nằm ngoài dự án tại D:\ai-models.


# 15. QUALITY ASSURANCE

Sau khi dựng video, phải kiểm tra thực tế:

- Kịch bản có hấp dẫn và dễ hiểu không.
- Hook có hiệu quả không.
- Nhân vật có nhất quán không.
- Có chuyển động thực sự hay chỉ là ảnh tĩnh.
- Scene có đủ ngữ cảnh không.
- Timing có khớp lời thoại không.
- Phụ đề có lỗi chính tả hoặc bị cắt không.
- Có vùng bị che, lỗi hình ảnh hoặc màn hình đen không.
- Audio có bị méo hoặc quá nhỏ không.
- Video có đúng tỷ lệ và độ phân giải không.
- File MP4 có chạy được không.

Render các frame đại diện và kiểm tra chúng.

Không chỉ nhìn vào code để tuyên bố video tốt.

Ưu tiên preview độ phân giải thấp trước để tiết kiệm
thời gian, sau đó mới render chất lượng hoàn chỉnh.

Dùng ffprobe kiểm tra file đầu ra.

Ghi lại thời gian render và tài nguyên sử dụng.


# 16. CHÍNH SÁCH THƯƠNG MẠI VÀ YOUTUBE

Mục tiêu là xây dựng thương hiệu animation nguyên bản.

Không tạo kênh reup, không sao chép nhân vật hoặc
kịch bản của người khác.

Không tạo nhiều video gần như giống hệt nhau chỉ
thay vài từ để đăng hàng loạt.

Việc dùng template nhằm tái sử dụng công nghệ,
không đồng nghĩa với lặp lại nội dung.

Mỗi video phải có câu chuyện hoặc giá trị riêng.

Kiểm tra giấy phép thương mại của tất cả tài nguyên.

Tham khảo:

https://support.google.com/youtube/answer/1311392

Không cam kết chắc chắn kênh được duyệt kiếm tiền.

Giai đoạn đầu, tôi sẽ tự kiểm tra và đăng video.

Không tự động đăng YouTube khi chưa được yêu cầu.


# 17. LỘ TRÌNH TRIỂN KHAI

PHASE 0: SETUP

- Kiểm tra workspace Windows.
- Kiểm tra Git, Node.js, npm, Python, FFmpeg và GPU.
- Kiểm tra dung lượng ổ D.
- Nghiên cứu CStack và Remotion.
- Cài các dependencies và skills cần thiết.
- Khởi tạo Remotion Studio.
- Thiết lập TTS và thư mục model.
- Chạy smoke test.

PHASE 1: FIRST ANIMATION

- Đề xuất một câu chuyện nguyên bản.
- Xây dựng 1-2 nhân vật.
- Tạo khoảng 5-8 phân cảnh phù hợp.
- Tạo lời thoại.
- Tạo storyboard hoặc animatic.
- Cho tôi kiểm tra storyboard.
- Dựng animation.
- Thêm phụ đề.
- Render MP4 hoàn chỉnh.
- Đánh giá chất lượng.

PHASE 2: REUSABLE ENGINE

- Chuẩn hóa các component.
- Xây dựng thư viện nhân vật và bối cảnh.
- Thêm biểu cảm và chuyển động.
- Chuẩn hóa scene data.
- Hoàn thiện TTS provider.
- Tích hợp cache và render lại từng phần.
- Thử sản xuất video thứ hai và thứ ba.

PHASE 3: AUTOMATION

- Nhập ý tưởng để tạo episode mới.
- Tự động tạo kịch bản và storyboard.
- Tự chọn tài nguyên.
- Tạo giọng đọc.
- Dựng và render video.
- Hỗ trợ queue và batch processing.
- Kiểm duyệt trước khi xuất.

PHASE 4: YOUTUBE GROWTH

- Quản lý các chủ đề.
- Ghi nhận video đã xuất bản.
- Phân tích retention và lượt xem.
- Rút kinh nghiệm về hook và nội dung.
- Tối ưu phong cách theo dữ liệu thực tế.
- Xem xét dashboard và auto-upload nếu cần.


# 18. CÁCH LÀM VIỆC

Hãy chủ động sử dụng terminal và các công cụ trong phạm vi
quyền được cấp để triển khai dự án.

Không chỉ trả lời bằng một kế hoạch lý thuyết.

Không tự ý thay đổi những dự án khác của tôi.

Không chạy các script bên ngoài khi chưa kiểm tra nội dung.

Khi cài đặt thất bại, hãy xác định nguyên nhân và sửa lỗi
thay vì tự ý thay đổi toàn bộ kiến trúc.

Khi cần quyết định liên quan đến chi phí, quyền truy cập
hoặc tài nguyên mà tôi chưa cung cấp, hãy hỏi tôi.

Tạo AGENTS.md để lưu các quy định lâu dài của dự án.

Tạo README.md hướng dẫn cài đặt, khởi động và sử dụng.

Tạo ROADMAP.md ghi các giai đoạn phát triển.

Cung cấp script PowerShell phù hợp để khởi động project
và render video một cách thuận tiện.

Mỗi giai đoạn, báo cáo những gì đã làm, lỗi tồn tại,
kết quả kiểm thử và những thao tác tôi cần thực hiện.


# 19. NHIỆM VỤ THỰC HIỆN NGAY

Bắt đầu PHASE 0 và PHASE 1.

Trước tiên hãy kiểm tra môi trường, nghiên cứu những repo
chính, cài đặt đúng các thành phần cần thiết và chạy
Remotion Studio.

Sau đó tạo video animation thử nghiệm nguyên bản:

- 30-60 giây.
- Tiếng Việt.
- Tỷ lệ 9:16.
- Một câu chuyện hài hước, gần gũi.
- Có 1-2 nhân vật.
- Có chuyển động thực sự.
- Có giọng kể và phụ đề.
- Có bản xem trước và file MP4.

Tận dụng workflow CStack, không phát triển từ đầu nếu
đã có template đáp ứng yêu cầu.

Chưa xây dựng dashboard riêng.
Chưa tự động đăng YouTube.
Chưa tải model tạo video nặng.
Chưa sử dụng dịch vụ trả phí.

Dừng sau khi có video thử nghiệm hoàn chỉnh để tôi
đánh giá chất lượng trước khi chuyển sang PHASE 2.

Hãy bắt đầu thực hiện ngay.