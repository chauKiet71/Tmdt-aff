#!/usr/bin/env bash
# Runs the shop on the server. Settings and backups stay outside the code, so replacing the code cannot lose them:
#   /opt/destry/.env   /opt/destry/backups/   /opt/destry/app/ (this project)
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
base="$(cd "$here/../.." && pwd)"
backups="$base/backups"
compose() { docker compose --env-file "$base/.env" -f "$here/compose.yml" "$@"; }

backup() {
  mkdir -p "$backups"
  local file="$backups/destry-$(date +%Y%m%d-%H%M%S).tgz"
  # Named as a backup only once complete: a broken one must not look usable.
  compose exec -T app tar -czf - -C /app/data . > "$file.part"
  mv "$file.part" "$file"
  # Keeps the newest 30.
  ls -1t "$backups"/destry-*.tgz | tail -n +31 | xargs -r rm --
  echo "Đã sao lưu: $file"
}

case "${1:-}" in
  up)
    [ -f "$base/.env" ] || { echo "Chưa có file $base/.env. Xem deploy/.env.example." >&2; exit 1; }
    if [ -n "$(compose ps -q --status running app)" ]; then backup; fi
    compose up -d --build
    # Only this shop's replaced images: the server may run other projects.
    docker image prune -f --filter label=com.docker.compose.project=destry > /dev/null
    echo "Đang chạy. Trang có thể cần khoảng một phút để hiện dữ liệu mới nhất."
    ;;
  backup) backup ;;
  restore)
    [ -f "${2:-}" ] || { echo "Cách dùng: shop.sh restore <file .tgz>" >&2; exit 1; }
    gzip -t "$2"
    backup
    compose exec -T app tar -xzf - -C /app/data < "$2"
    echo "Đã khôi phục. Cửa hàng hiện dữ liệu này sau khoảng một phút."
    ;;
  logs) compose logs --tail 100 -f app ;;
  stop) compose stop ;;
  *) echo "Cách dùng: shop.sh up | backup | restore <file> | logs | stop" >&2; exit 1 ;;
esac
