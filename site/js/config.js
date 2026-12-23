/*
 * K-TAROT 사이트 설정. 여기만 고치면 사이트 전체에 반영돼요.
 * 날짜는 한국 시간 기준이에요.
 */
window.KT_CONFIG = {
  betaDate: '2026-12-23',      // 베타 체험이 열리는 날
  openDate: '2027-01-01',      // 정식 오픈일
  betaUrl: 'https://ktarot-nine.vercel.app/app/',   // 베타 앱 주소. betaDate(한국 시간 0시)가 되면 버튼이 저절로 열려요

  // 사전예약·의견을 저장할 Supabase (Project Settings > API 에서 복사)
  supabaseUrl: '',             // 예: https://abcd1234.supabase.co
  supabaseAnonKey: '',         // anon public 키 (공개해도 되는 키예요)

  // 베타 앱 로그인. Supabase > Authentication > Sign In / Providers 에서 켠 것만 true 로 바꿔요.
  // false 인 동안에는 로그인 없이 이 기기에만 저장하며 둘러볼 수 있어요.
  login: { kakao: false, google: false },

  // 카카오톡 공유(친구 고르는 창). Kakao Developers > 앱 키 > JavaScript 키 (공개용 키예요).
  // 비어 있으면 휴대폰 공유 창이나 복사로 대신해요. REST API 키·Admin 키·Client Secret 은 절대 넣지 마세요.
  kakaoJsKey: '',

  // 1/1 마음당 개업고사 · 연등 달기 (앱 /app/gosa/). 계좌를 비워 두면 '마음만'(무료) 연등만 열려요.
  // 계좌번호·예금주는 입금받을 공개 정보예요. 은행 비밀번호·OTP 같은 건 절대 넣지 마세요.
  gosa: { openAt: '2027-01-01', bank: '', account: '', holder: '',   // 법인 계좌 정리되면 바꿔요
          paypal: '' },   // 해외 후원: PayPal.Me 주소 (예: https://paypal.me/ktarot). 비우면 PayPal 칸이 안 보여요

  operator: 'Ktarot_official',                // 운영자(또는 회사) 이름 (개인정보 처리방침 책임자)
  artist: '타로제이',                  // 카드 원화 작가 이름 (푸터)
  contactEmail: '',            // 문의 이메일 (푸터, 개인정보 처리방침)
  youtube: '',                 // 유튜브 채널 주소 (비어 있으면 숨겨요)

  // 사업자 정보 (상호와 사업자등록번호가 있어야 푸터에 보여요)
  biz: { name: '', ceo: '', no: '', mail: '', addr: '', email: '', tel: '' }
};
