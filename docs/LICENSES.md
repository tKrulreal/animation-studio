# Nguồn và quyền sử dụng

## Thành phần đang dùng

Bổ sung SFX v2: 7 hiệu ứng phi âm nhạc được tổng hợp bằng code của dự án, dùng bộ tiện ích DSP CStack theo MIT. Không lấy mẫu recording, bài hát hoặc hiệu ứng từ video bên ngoài. Nguồn ở tools/add_sound_effects.py, cue ở episodes/ep001/sound-design.json, WAV dùng lại ở public/assets/sfx. Attribution CStack được giữ trong tools/licenses/CSTACK-LICENSE.

| Thành phần | Version/revision | Quyền/ghi chú |
|---|---|---|
| CStack | 72c4a9be18c1a7d455ecc3f5a4d4547725970a10 | MIT, Charles Zheng 2026. Giữ CSTACK-LICENSE trong skill và tools/licenses; camera.tsx lấy trực tiếp, board.py được chuyển thể cho Windows. |
| Remotion | npm 4.0.552 | Remotion Free License cho cá nhân, tổ chức tối đa 3 nhân viên hoặc đánh giá phi thương mại. Không phải MIT. Bản giấy phép thực tế trong tools/licenses/REMOTION-LICENSE.md. |
| Remotion Skills | f5a5c35113cc558a1cadb5c2c1201adbdba368e3 | Bộ hướng dẫn chính thức 4.0.552; repository không có LICENSE riêng tại root, không tự gán MIT. Dùng nội bộ làm hướng dẫn, không lấy artwork từ bộ khác. |
| VieNeu code | 3.9.2, 63aead5deb7b21c1301c6e4dcd6be1edf19a1bbb | Apache-2.0, giữ license/notice upstream. |
| VieNeu v3 Turbo weights | b5daee790bf7f94da74232259b4d8388dd2b80a7 | Apache-2.0 theo LICENSE/model card đã có trên máy; kiểm tra SHA256 inventory. |
| MOSS Nano ONNX codec | Xem provenance.json | Model card ghi Apache-2.0, giữ attribution OpenMOSS-Team. |
| Font | Arial hệ thống Windows | Dùng font được cài trên máy; không phân phối font file trong repo. |
| Tí, Bông, phòng trọ, bánh mì, kịch bản | Tạo mới trong dự án | SVG/code/nội dung nguyên bản cho dự án; không sử dụng hình hoặc nhân vật kênh khác. |

Preset EP001: Anh Khôi (kể chuyện), Minh Quân (Tí), Mỹ Duyên (Bông). Model card local ở `docs/vieneu-model-card.md`, đoạn FAQ ghi: preset assets cùng license Apache-2.0, audio dùng được trong commercial/monetized content, người nói/chủ thể quyền đã đồng ý AI training và tổng hợp. Đây là tuyên bố nhà phát hành, không phải kiểm toán độc lập nguồn dữ liệu. Không clone bất kỳ người thật nào trong MVP.

Nguồn chính thức để kiểm tra lại:

- [CStack license](https://github.com/goodnight000/cstack/blob/72c4a9be18c1a7d455ecc3f5a4d4547725970a10/LICENSE)
- [Remotion licensing/pricing](https://www.remotion.dev/docs/license/pricing)
- [VieNeu model card](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo)
- [MOSS Nano ONNX](https://huggingface.co/OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX)
- [YouTube monetization policy](https://support.google.com/youtube/answer/1311392)

Tại thời điểm nghiên cứu 2026-12-30, trang YouTube nhấn mạnh nội dung nguyên bản và khác biệt về nội dung giữa các tập; template công nghệ không bảo đảm kiếm tiền. Không tự đăng hoặc cam kết được duyệt.

Video mẫu YouTube trong brief không truy cập được qua web tool. Chưa xem hoặc phân tích chuyển động của video đó; phong cách đang dựa trên mô tả người dùng. Không tải recording/nhạc/hình từ video.

## Repo tham khảo chưa cài

Dashboard 0.2 bổ sung `@remotion/player` 4.0.552 theo cùng giấy phép Remotion đã lưu và Vite 8.4.6 (MIT). Node SQLite là module đi kèm Node 24; không thêm SQLite package ngoài. License đi kèm các dependency được giữ trong node_modules khi cài; package-lock.json pin phiên bản. Không dùng/import mã từ Sign-in-with-ChatGPT DevKit có giấy phép phi thương mại; dashboard chỉ gọi Codex CLI chính thức đã có trên máy.

- Animation Skills: có bộ style/template; MVP handmade cut-out đã được CStack đáp ứng, không thêm dependency style trùng lặp.
- Storytake: workflow short-video self-hosted; chưa cần vì MVP không xây dashboard.
- Storybook-ai: mô hình theme → storybook video; có thể tham khảo tổ chức nội dung về sau, không đưa pipeline khác vào MVP.
- Story-animator: story 2D bằng Remotion, mô tả dùng ElevenLabs; phần thoại không phù hợp yêu cầu local miễn phí, không cài.

Chỉ đọc trang giới thiệu các repo phụ; chưa kiểm toán sâu script/dependency/license vì không chạy hay tích hợp chúng. Không lấy code/assets từ các repo đó.
