#!/usr/bin/env python3
"""K-TAROT 자동 검사 — 사람이 쓴 코드든 Claude가 쓴 코드든 같은 기준으로 봐요.

    python3 tools/check.py          # 저장소 전체 검사 (GitHub Actions도 이걸 돌려요)

하나라도 걸리면 종료 코드 1 → PR/푸시에 빨간 X가 떠요.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

problems = []
def bad(path, why):
    problems.append(f'  ✗ {path}: {why}')

files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True).stdout.split()
files = [f for f in files if os.path.isfile(f)]
TEXT = ('.js', '.mjs', '.html', '.css', '.json', '.sql', '.py', '.md', '.yml', '.yaml', '.txt', '.webmanifest', '.toml', '.sh')
VENDOR = ('site/app/vendor/',)

# 1) 비밀 키 — 하나라도 나오면 바로 실패. (publishable/anon 공개 키는 괜찮아요)
SECRETS = [
    (r'sb_secret_[A-Za-z0-9_-]{10,}', 'Supabase secret 키'),
    (r'service_role', 'service_role 이라는 글자 (서버 전용 키 이름)'),
    (r'-----BEGIN [A-Z ]*PRIVATE KEY-----', '개인 키'),
    (r'GOCSPX-[A-Za-z0-9_-]{10,}', 'Google OAuth Client Secret'),
    (r'gh[pousr]_[A-Za-z0-9]{30,}', 'GitHub 토큰'),
    (r'AKIA[0-9A-Z]{16}', 'AWS 키'),
    (r'sk-(ant-|live_|proj-)?[A-Za-z0-9_-]{20,}', 'API 비밀 키'),
    (r'postgres(ql)?://[^\s:@/]+:[^\s@/]+@', 'DB 비밀번호가 든 주소'),
]
# JWT 중 role 이 service_role 인 것 (옛 Supabase 키 형식)
JWT = re.compile(r'eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}')
# 이 검사 파일 자신과 규칙 문서는 패턴 설명 때문에 빼요
SECRET_SKIP = {'tools/check.py', 'SECURITY.md', 'CONTRIBUTING.md', 'PRINCIPLES.md', 'CLAUDE.md', 'README.md',
               '.github/pull_request_template.md'}

# 2) 올리면 안 되는 파일
for f in files:
    base = os.path.basename(f)
    if base.startswith('.env') or f.endswith(('.pem', '.key', '.p12', '.keystore', '.jks')) or base == 'credentials.json':
        bad(f, '비밀 정보 파일은 저장소에 올리면 안 돼요')
    if '/' not in f and f.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp', '.zip', '.mp4')):
        bad(f, '맨 위 폴더에 그림·압축 파일이 있어요 (시험용 스크린샷이 실수로 올라간 듯해요)')
    if os.path.getsize(f) > 5 * 1024 * 1024 and not f.startswith('raw/'):
        bad(f, f'파일이 너무 커요 ({os.path.getsize(f)//1024//1024}MB > 5MB)')

for f in files:
    if not f.endswith(TEXT) or f.startswith(VENDOR):
        continue
    try:
        s = open(f, encoding='utf-8').read()
    except UnicodeDecodeError:
        bad(f, 'UTF-8 글자가 아니에요'); continue
    if f not in SECRET_SKIP:
        for pat, name in SECRETS:
            if f.endswith('.sql') and name.startswith('service_role'):
                continue  # SQL 주석에서 역할 이름을 말할 수는 있어요
            if re.search(pat, s):
                bad(f, f'비밀 정보로 보여요 — {name}')
        for m in JWT.finditer(s):
            import base64
            try:
                body = m.group(1) + '=' * (-len(m.group(1)) % 4)
                if 'service_role' in base64.urlsafe_b64decode(body).decode('utf-8', 'ignore'):
                    bad(f, '비밀 정보로 보여요 — service_role JWT 키')
            except Exception:
                pass

    # 3) 보안 정책(CSP)에 막히는 코드 — 사이트 파일만
    if f.startswith('site/') and f.endswith('.html'):
        for m in re.finditer(r'<script(\s[^>]*)?>', s, re.I):
            if 'src=' not in (m.group(1) or '') and 'application/ld+json' not in (m.group(1) or ''):
                bad(f, '인라인 <script> 는 CSP 에 막혀요 → js 파일로 옮겨 주세요')
        if re.search(r'\son[a-z]+\s*=\s*["\']', s):
            bad(f, 'onclick="" 같은 인라인 이벤트는 CSP 에 막혀요 → addEventListener 로')
        if re.search(r'(src|href)\s*=\s*["\']http://', s):
            bad(f, 'http:// 주소는 막혀요 → https:// 로')
    if f.startswith('site/') and f.endswith('.js'):
        if re.search(r'\beval\s*\(|new\s+Function\s*\(', s):
            bad(f, 'eval / new Function 은 쓰지 않아요 (CSP·보안)')
        if re.search(r'''<[a-z][^<>]*\son[a-z]+=\\?["']''', s):
            bad(f, 'HTML 글자 안의 onclick="" 은 CSP 에 막혀요 → addEventListener 로')
        if re.search(r'''setTimeout\s*\(\s*['"]''', s):
            bad(f, 'setTimeout 에 글자 코드를 넣지 않아요')

    # 4) 망가진 설정 파일
    if f.endswith(('.json', '.webmanifest')):
        try:
            json.loads(s)
        except Exception as e:
            bad(f, f'JSON 이 깨졌어요 ({e})')

# 5) 공개 키 자리 확인 — config.js 에는 publishable 키만
cfg = 'site/js/config.js'
if os.path.exists(cfg):
    s = open(cfg, encoding='utf-8').read()
    for k in re.findall(r'sb_[a-z]+_[A-Za-z0-9_-]+', s):
        if not k.startswith('sb_publishable_'):
            bad(cfg, '공개용(publishable) 키가 아닌 키가 들어 있어요')

# 6) CSP 헤더가 빠지지 않았는지
try:
    v = json.load(open('vercel.json'))
    keys = {h['key'] for g in v.get('headers', []) for h in g['headers']}
    for need in ('Content-Security-Policy', 'X-Content-Type-Options', 'Strict-Transport-Security'):
        if need not in keys:
            bad('vercel.json', f'보안 헤더 {need} 가 없어요')
    csp = next(h['value'] for g in v['headers'] for h in g['headers'] if h['key'] == 'Content-Security-Policy')
    if "'unsafe-eval'" in csp or re.search(r"script-src[^;]*'unsafe-inline'", csp):
        bad('vercel.json', "CSP script-src 에 unsafe-inline / unsafe-eval 을 넣지 않아요")
except (OSError, StopIteration, KeyError, ValueError) as e:
    bad('vercel.json', f'읽을 수 없어요 ({e})')

# 7) 자바스크립트 문법 (node 가 있을 때)
if subprocess.run(['which', 'node'], capture_output=True).returncode == 0:
    for f in files:
        if f.startswith('site/') and f.endswith('.js') and not f.startswith(VENDOR):
            r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
            if r.returncode:
                bad(f, '자바스크립트 문법 오류\n      ' + r.stderr.strip().splitlines()[-1])

if problems:
    print(f'검사 실패 {len(problems)}건:')
    print('\n'.join(problems))
    sys.exit(1)
print(f'검사 통과 ✓ (파일 {len(files)}개)')
