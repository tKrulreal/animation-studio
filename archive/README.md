# Dữ liệu dashboard đã nghỉ dùng

Người dùng yêu cầu gỡ dashboard và tiếp tục điều hành Animation Studio qua cuộc chat. Pipeline gốc, EP001 và thư viện tài nguyên được giữ tại vị trí đang dùng.

`dashboard-retired.zip` là dữ liệu sáng tạo được giữ để tham khảo hoặc phục hồi thủ công, không phải ứng dụng cần khởi động. Gói có 148 tệp nguồn cùng manifest:

- `retirement/projects-export.json`: toàn bộ 8 project (gồm EP001 đã nhập), 4 job, 3 asset và 91 event; giữ cả các bản nháp chưa xuất ra thư mục episode.
- `episodes/p-*/`, `public/episodes/p-*/`, `output/p-*/`: kịch bản, storyboard, audio, timing, phụ đề, preview/final và báo cáo của ba project có tệp đã sinh.
- `public/assets/imported/`: các tài nguyên đã nhập.
- `studio-data/studio.sqlite`: snapshot database sau khi dừng server.
- `retirement/Film.before-cleanup.tsx`: bản sao chỉnh sửa có sẵn của người dùng; tệp làm việc được giữ nguyên.
- `retirement/ep001-integration-baseline.json`: hash của kịch bản, timing, approval và hai MP4 EP001 để kiểm tra không thay đổi.
- `retirement/manifest.json`: kích thước và SHA256 từng tệp trong gói.

Đã kiểm tra CRC và SHA256 của từng tệp sau khi nén. `verification.json` lưu hash/kích thước toàn bộ ZIP. ZIP chỉ ở máy này, được loại khỏi Git. Mã dashboard đã commit vẫn có trong lịch sử Git ở `03375a5`; mã ứng dụng/cache đã gỡ khỏi thư mục làm việc và đưa vào Thùng rác.

Có thể mở ZIP bằng File Explorer để lấy một video hoặc bản nháp. Không giải nén đè toàn bộ lên dự án đang dùng.
