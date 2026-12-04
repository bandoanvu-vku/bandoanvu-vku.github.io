#!/usr/bin/env bash
# Gắn ?v=<thời điểm> vào mọi đường dẫn .js/.css nội bộ (thẻ trong *.html và chỗ nạp động trong *.js)
# để trình duyệt lấy file mới ngay sau mỗi lần đưa lên (GitHub Pages cho trình duyệt giữ file 10 phút).
# CHẠY TRƯỚC MỖI COMMIT có sửa giao diện:  bash scripts/phien-ban.sh
set -euo pipefail
cd "$(dirname "$0")/.."
V=$(TZ=Asia/Bangkok date +%y%m%d%H%M)
find . -name '*.html' -not -path './.git/*' -print0 | xargs -0 perl -pi -e 's#((?:src|href)="(?:/|\.\./)[a-z0-9/_-]+\.(?:js|css))(?:\?v=[0-9]+)?"#$1?v='"$V"'"#g'
find . -maxdepth 1 -name '*.js' -print0 | xargs -0 perl -pi -e 's#(\.src = '"'"'/[a-z0-9_-]+\.js)(?:\?v=[0-9]+)?'"'"'#$1?v='"$V"''"'"'#g'
find . -name '*.html' -not -path './.git/*' -print0 | xargs -0 perl -pi -e 's#(\.src = '"'"'/[a-z0-9_-]+\.js)(?:\?v=[0-9]+)?'"'"'#$1?v='"$V"''"'"'#g'
echo "Phiên bản giao diện: $V"
