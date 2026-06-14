# TeachFlow AI Interactive V6 REDIS FIXED

這版修正資料儲存問題，改用官方 @upstash/redis 套件。

## Vercel 必填環境變數
OPENAI_API_KEY
OPENAI_MODEL=gpt-4.1-mini
KV_REST_API_URL
KV_REST_API_TOKEN

或 Redis 變數：
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN

## 部署後測試
打開 /api/debug。
若看到 using: Upstash Redis，即成功。
若看到 temporary memory fallback，代表環境變數沒有套用 Production 或尚未 Redeploy。
