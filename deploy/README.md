# Đưa cửa hàng lên VPS

Bộ này chạy trang web bằng Docker, có Caddy đứng trước để tự xin và gia hạn chứng chỉ https. Danh mục, sản phẩm và ảnh tải lên từ trang admin nằm ở vùng lưu riêng, nên cập nhật code không làm mất.

## Cần có

- VPS chạy Ubuntu 22.04 trở lên, RAM từ 2 GB, ổ trống từ 10 GB.
- Một tên miền, bản ghi A trỏ về IP của VPS. Trang admin bắt buộc có https, mà https cần tên miền.
- Cổng 80 và 443 mở. Nhiều nhà cung cấp có tường lửa riêng trong trang quản lý VPS.

Trong các lệnh dưới, thay `IP-VPS` bằng địa chỉ IP của bạn.

## Lần đầu

**1. Trên VPS** (đăng nhập bằng `ssh root@IP-VPS`), cài Docker và tạo thư mục:

```bash
curl -fsSL https://get.docker.com | sh
mkdir -p /opt/destry/app
```

**2. Trên máy Windows**, mở PowerShell tại thư mục dự án, đóng gói code rồi gửi lên:

```powershell
& "$env:SystemRoot\System32\tar.exe" -czf "$env:TEMP\destry.tgz" --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./.claude --exclude=./.agents --exclude=./docs --exclude=./.env.local --exclude=./deploy/.env --exclude=./tsconfig.tsbuildinfo .
```

```powershell
scp "$env:TEMP\destry.tgz" root@IP-VPS:/opt/destry/
```

**3. Trên VPS**, giải nén và tạo file cài đặt:

```bash
cd /opt/destry
tar -xzf destry.tgz -C app
cp app/deploy/.env.example .env
chmod 600 .env
nano .env
```

Điền `DOMAIN` (ví dụ `shop.example.com`, không có `https://`) và `ADMIN_PASSWORD`. Đặt mật khẩu mới, đừng dùng lại mật khẩu trên máy của bạn.

**4. Chạy:**

```bash
bash app/deploy/shop.sh up
```

Lần đầu mất vài phút. Xong thì mở `https://tên-miền-của-bạn` và `https://tên-miền-của-bạn/admin`.

## Cập nhật code về sau

Đóng gói và gửi lại như bước 2, rồi trên VPS:

```bash
cd /opt/destry
mkdir app-new && tar -xzf destry.tgz -C app-new
mv app "app-$(date +%Y%m%d-%H%M%S)" && mv app-new app
bash app/deploy/shop.sh up
```

`up` tự sao lưu dữ liệu trước. Trong khoảng một phút đầu, vài trang có thể còn hiện dữ liệu cũ rồi tự đúng lại.

Bản code trước vẫn còn trong thư mục `app-<ngày giờ>`. Muốn quay lại thì đổi tên nó thành `app` rồi chạy `up`. Khi bản mới đã ổn, bạn có thể xóa các thư mục cũ này.

**Từ khi trang đã chạy trên VPS, hãy sửa sản phẩm ở admin trên VPS.** Dữ liệu trên máy bạn chỉ được dùng cho lần chạy đầu tiên; sửa ở máy bạn sau đó sẽ không lên trang thật.

## Sao lưu

```bash
bash /opt/destry/app/deploy/shop.sh backup
```

File nằm trong `/opt/destry/backups`, giữ 30 bản mới nhất. Để tự sao lưu lúc 3 giờ sáng mỗi ngày, chạy `crontab -e` và thêm dòng:

```
0 3 * * * bash /opt/destry/app/deploy/shop.sh backup
```

VPS hỏng thì các bản này mất theo, nên thỉnh thoảng tải về máy (chạy trên Windows):

```powershell
scp "root@IP-VPS:/opt/destry/backups/*.tgz" .
```

Khôi phục một bản (dữ liệu hiện tại được sao lưu trước):

```bash
bash /opt/destry/app/deploy/shop.sh restore /opt/destry/backups/TÊN-FILE.tgz
```

## Đưa cửa hàng lên Google

1. Mở [Google Search Console](https://search.google.com/search-console), thêm địa chỉ cửa hàng theo kiểu "Tiền tố URL", chọn cách xác minh "Thẻ HTML" và chép dòng thẻ Google đưa.
2. Trong trang admin, mở mục SEO, dán vào ô "Mã xác minh Google Search Console" rồi lưu. Quay lại Google bấm Xác minh.
3. Trong Search Console, mở Sơ đồ trang web (Sitemaps) và gửi `sitemap.xml`. Chỉ cần làm một lần.
4. Mỗi khi đăng bài mới, dán địa chỉ bài vào ô kiểm tra URL ở đầu trang và bấm "Yêu cầu lập chỉ mục".

## Khi có trục trặc

| Hiện tượng | Cách xử lý |
| --- | --- |
| Không vào được trang, báo lỗi chứng chỉ | Kiểm tra tên miền đã trỏ đúng IP và cổng 80, 443 đã mở. Xem thêm: `docker logs destry-caddy-1` |
| Trang báo lỗi 502 | Đợi nửa phút sau khi chạy `up`. Vẫn còn thì xem `bash app/deploy/shop.sh logs` |
| Cài đặt dừng giữa chừng, có chữ `Killed` | VPS thiếu RAM. Thêm bộ nhớ ảo: `fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile` |
| Quên hoặc muốn đổi mật khẩu admin | Sửa `ADMIN_PASSWORD` trong `/opt/destry/.env` rồi chạy lại `shop.sh up` |

Đừng chạy `docker compose down` kèm `-v`: nó xóa luôn vùng lưu dữ liệu.

`docker-compose.yml` ở thư mục gốc là của mẫu dự án ban đầu, không giữ dữ liệu admin và không có https. Trên VPS chỉ dùng bộ trong thư mục `deploy`.
