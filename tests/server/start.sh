#!/bin/sh
# A throwaway database and fake keys: nothing here talks to Cloudflare, Google or Razorpay.
set -e
rm -rf .wrangler/test
npx wrangler d1 migrations apply backdrive --local --persist-to .wrangler/test >/dev/null
exec npx wrangler dev --port 8799 --persist-to .wrangler/test \
  --var BETTER_AUTH_SECRET:test-only-secret-0123456789abcdefghij --var ALLOW_PASSWORD:1 --var SALES_OPEN:1 --var DAILY_PRO_PAGES:3 \
  --var RAZORPAY_KEY_ID:rzp_test_fake --var RAZORPAY_KEY_SECRET:fake_key_secret \
  --var RAZORPAY_WEBHOOK_SECRET:fake_hook_secret --var RAZORPAY_API:http://localhost:8798
