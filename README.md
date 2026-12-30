# cal2number — Path-to-N Math Puzzle

Game giải đố toán học nối chuỗi **Path-to-N** phong cách **Neo-Brutalism** (tiến hóa từ ý tưởng CaltoN), chạy offline-first hoàn toàn trên trình duyệt.

## Live URLs
- **Game:** https://game-cal2number.nexties.app
- **Landing Page:** https://cal2number.nexties.app

## Cấu trúc thư mục
```text
game-cal2number/
├── docs/
│   └── gemini-code-1798651142924.html   # Tài liệu đặc tả & bản gốc mẫu giao diện
├── game/                                # Trang game tĩnh (PWA + Service Worker) -> game-cal2number.nexties.app
│   ├── index.html
│   ├── icon.svg
│   ├── manifest.webmanifest
│   ├── sw.js
│   ├── _headers
│   ├── robots.txt
│   └── wrangler.toml
├── landing/                             # Trang landing mô tả ý tưởng & chơi thử -> cal2number.nexties.app
│   ├── index.html
│   ├── icon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── llms.txt
│   ├── _headers
│   └── wrangler.toml
└── package.json
```

## 5 Chế độ chơi
| Mode | Lưới | Phép tính | Thời gian | Cộng giây |
| --- | --- | --- | --- | --- |
| **Arcade** | 4×4 | `+ / −` | 60s ↓ | `+2s` (`+3s` nếu chuỗi ≥ 4 nút) |
| **Daily** | 4×4 | `+ / −` | 00:00 ↑ | 5 vòng/ngày theo seed Mulberry32 (`YYYY-MM-DD`) |
| **Kids** | 3×3 | `+ / −` | ∞ | Số nhỏ 1–6, không áp lực thời gian |
| **Nối dài** | 4×4 | `+ / −` | 45s ↓ | `L × (L − 1) ÷ 2` giây (`2→+1s`, `3→+3s`, `4→+6s`, `5→+10s`...) |
| **Thử thách ×** | 4×4 | `+ / − / ×` | 75s ↓ | `+2s` (`+4s` nếu có `×`), thêm `+1s` nếu ≥ 4 nút; điểm `×1.5` khi dùng `×` |

## Deploy lên Cloudflare (Static Assets Workers)
```bash
npm run deploy:game
npm run deploy:landing
# hoặc cả hai:
npm run deploy:all
```
