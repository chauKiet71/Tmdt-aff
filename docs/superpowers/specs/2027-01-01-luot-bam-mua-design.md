# Lượt bấm mua

**Mục đích:** biết khách bấm "Mua ngay" ở sản phẩm nào, lúc nào, từ vị trí nào, để chọn sản phẩm nên đẩy mạnh.

**Cách làm đã chọn:** website tự ghi. Google Analytics có thêm nguồn khách nhưng phải xem ở trang khác và hay bị chặn.

- Mỗi lượt bấm là một dòng trong `data/clicks.jsonl`: thời gian, mã sản phẩm, vị trí nút (danh sách, trang chi tiết, xem nhanh, yêu thích, bài viết).
- Trình duyệt báo về `/admin/buy-now` bằng `sendBeacon`; liên kết sang TikTok Shop không chờ và không đổi. Địa chỉ nằm dưới `/admin` vì cookie đăng nhập chỉ gửi tới đó.
- Không tính: lượt bấm lại cùng sản phẩm trong 5 giây, người đang đăng nhập admin, bot phổ biến.
- Không lưu tên hay IP. IP chỉ nằm trong bộ nhớ tối đa một phút để nhận ra lượt bấm lặp.
- Admin: mục "Lượt bấm mua" theo hôm nay / 7 ngày / 30 ngày / tất cả (giờ Việt Nam), và cột "Lượt bấm" (tất cả thời gian) sắp xếp được trong bảng Sản phẩm.
- Tệp dữ liệu có trong bản sao lưu của server, không lên GitHub và không vào Docker image.

**Ngoài phạm vi:** số đơn hàng thật (chỉ TikTok biết), nguồn khách (Facebook, Google, quảng cáo).
