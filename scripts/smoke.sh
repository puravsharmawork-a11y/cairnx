#!/usr/bin/env bash
# Live smoke test against a running server. Usage: BASE=http://localhost:3100 bash scripts/smoke.sh
BASE=${BASE:-http://localhost:3000}; J='content-type: application/json'; pass=0; fail=0
chk(){ if [ "$2" = "$3" ]; then pass=$((pass+1)); echo "PASS $1"; else fail=$((fail+1)); echo "FAIL $1 (got $2, want $3)"; fi; }
code(){ curl -s -o /dev/null -w "%{http_code}" "$@"; }
EM="smoke$RANDOM@test.dev"; CJ=$(mktemp)
chk "health" "$(code $BASE/api/health)" 200
chk "landing" "$(code $BASE/)" 200
chk "login page" "$(code $BASE/login)" 200
chk "forgot page" "$(code $BASE/forgot)" 200
chk "unknown page 404" "$(code $BASE/nope)" 404
chk "app requires login" "$(code $BASE/today)" 307
chk "demo disabled by default" "$(code -X POST $BASE/api/auth/demo -H "$J" -d '{}')" 404
chk "share needs login" "$(code $BASE/api/share)" 401
chk "v1 summary needs token" "$(code $BASE/api/v1/summary)" 401
chk "bad json rejected" "$(code -X POST $BASE/api/auth/login -H "$J" -d 'nope')" 400
chk "short password rejected" "$(code -X POST $BASE/api/auth/signup -H "$J" -d "{\"name\":\"A\",\"email\":\"$EM\",\"password\":\"x\"}")" 400
chk "csrf: cross-site POST blocked" "$(code -X POST $BASE/api/auth/login -H "$J" -H 'origin: https://evil.test' -d '{"email":"a@b.co","password":"x"}')" 403
chk "signup (web)" "$(code -c $CJ -X POST $BASE/api/auth/signup -H "$J" -d "{\"name\":\"Smoke\",\"email\":\"$EM\",\"password\":\"password123\",\"tz\":\"Asia/Kolkata\"}")" 201
chk "duplicate email" "$(code -X POST $BASE/api/auth/signup -H "$J" -d "{\"name\":\"Smoke\",\"email\":\"$EM\",\"password\":\"password123\"}")" 409
chk "new user sent to /welcome" "$(curl -s -b $CJ -o /dev/null -w '%{redirect_url}' $BASE/today | sed 's#.*/##')" welcome
chk "welcome page renders" "$(code -b $CJ $BASE/welcome)" 200
chk "wrong password" "$(code -X POST $BASE/api/auth/login -H "$J" -d "{\"email\":\"$EM\",\"password\":\"wrongwrong\"}")" 401
chk "forgot is generic for unknown email" "$(code -X POST $BASE/api/auth/forgot -H "$J" -d '{"email":"nobody@test.dev"}')" 200
chk "reset with bad token" "$(code -X POST $BASE/api/auth/reset -H "$J" -d '{"token":"aaaaaaaaaaaaaaaa","password":"password123"}')" 400
TOK=$(curl -s -X POST $BASE/api/v1/auth/login -H "$J" -d "{\"email\":\"$EM\",\"password\":\"password123\"}" | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
A="authorization: Bearer $TOK"
chk "v1 me" "$(code $BASE/api/v1/me -H "$A")" 200
chk "v1 finish onboarding" "$(code -X PATCH $BASE/api/v1/me -H "$A" -H "$J" -d '{"onboarded":true}')" 200
GID=$(curl -s -X POST $BASE/api/v1/goals -H "$A" -H "$J" -d '{"title":"Ship it","kind":"tasks","target":20,"deadline":"2099-01-01","color":"#2F7A55"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["data"]["id"])')
chk "v1 goal created" "$([ -n "$GID" ] && echo ok)" ok
chk "v1 past deadline rejected" "$(code -X POST $BASE/api/v1/goals -H "$A" -H "$J" -d '{"title":"x","kind":"tasks","target":20,"deadline":"2001-01-01","color":"#2F7A55"}')" 400
TODAY=$(curl -s $BASE/api/v1/summary -H "$A" | python3 -c 'import sys,json;print(json.load(sys.stdin)["today"])')
TID=$(curl -s -X POST $BASE/api/v1/tasks -H "$A" -H "$J" -d "{\"title\":\"First\",\"goalId\":\"$GID\",\"weight\":3,\"due\":\"$TODAY\"}" | python3 -c 'import sys,json;print(json.load(sys.stdin)["data"]["id"])')
chk "v1 task created" "$([ -n "$TID" ] && echo ok)" ok
chk "v1 toggle done" "$(code -X POST $BASE/api/v1/tasks/$TID/toggle -H "$A" -H "$J" -d '{"done":true}')" 200
chk "v1 summary" "$(code $BASE/api/v1/summary -H "$A")" 200
chk "v1 bad uuid" "$(code -X DELETE $BASE/api/v1/tasks/not-a-uuid -H "$A")" 404
chk "v1 bad token" "$(code $BASE/api/v1/summary -H 'authorization: Bearer junk')" 401
chk "web: settings reachable once onboarded (cookie user still not onboarded)" "$(curl -s -b $CJ -o /dev/null -w '%{http_code}' $BASE/settings)" 200
# the cookie user and the token user are the same account, which is now onboarded
chk "today renders" "$(code -b $CJ $BASE/today)" 200
for p in goals tasks insights settings; do chk "page /$p" "$(code -b $CJ $BASE/$p)" 200; done
chk "goal detail" "$(code -b $CJ $BASE/goals/$GID)" 200
# With streaming (loading.tsx) Next sends 200 first, then renders the not-found page, so assert on the content.
chk "goal detail bad id shows not-found page" "$(curl -s -b $CJ $BASE/goals/00000000-0000-0000-0000-000000000000 | grep -c "find that page")" 1
for q in "size=post" "size=story&names=1" "size=post&pace=0&streak=0"; do
  curl -s -b $CJ -o /tmp/share.png -w "%{http_code} %{content_type}\n" "$BASE/api/share?$q" | tee /tmp/sh.txt >/dev/null
  chk "share card ($q)" "$(cut -d' ' -f1,2 /tmp/sh.txt | tr -d '\n')" "200 image/png"
  chk "share is a png ($q)" "$(head -c 4 /tmp/share.png | tail -c 3)" PNG
done
chk "export" "$(code -b $CJ $BASE/api/export)" 200
chk "csp header" "$(curl -sI $BASE/login | grep -ci '^content-security-policy')" 1
chk "logout" "$(code -b $CJ -X POST $BASE/api/auth/logout)" 303
chk "after logout cookie is dead" "$(code -b $CJ $BASE/api/share)" 401
chk "v1 logout" "$(code -X POST $BASE/api/v1/auth/logout -H "$A")" 200
chk "token revoked after logout" "$(code $BASE/api/v1/me -H "$A")" 401
echo; echo "passed $pass, failed $fail"; [ $fail -eq 0 ]
