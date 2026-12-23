// 앱 기본 설정 (CSP 때문에 index.html 안 인라인 스크립트 대신 파일로 둬요)
window.KT_APP = {
  v: '20261219m',
  start: 'App1C_Peek',
  screens: ['App1C_Peek', 'App19_Login', 'App2_Destiny', 'App24_Onboarding', 'App3_Home', 'App8_Collection', 'App32_FindNumber', 'App20_MyPage', 'App36_Help',
    /* 12/18 운영자 배포 계획: 1차(크리스마스) 화면. 2·3차는 조율판 off + dc.js DEFAULT_OFF 로 닫힘 */ 'App4_Union', 'App5_ReArt', 'App6_Map', 'App7_Shop', 'App9_Crew', 'App10_Hidden', 'App11_Immersive', 'App12_Concert', 'App13_Sansa', 'App14_Wish', 'App15_News', 'App16_MaskBox', 'App17_Unknown', 'App18_Odds', 'App22_SansaQuest', 'App23_Charge', 'App25_Alerts', 'App26_WishBox', 'App27_Gift', 'App28_Community', 'App31_Goods', 'App33_TarotJ', 'App34_BugHunt', 'App35_Saju', 'App37_Maum', 'App38_Mission', 'App39_WorldCodex',
    /* 운영 조율판: /app/admin 안에서만 열려요 */ 'Admin'],
  home: function () {
    var a = window.KTAuth && KTAuth.afterName();
    if (a) return a;
    // 로그인한 사람은 운명 카드가 이 기기에 없어도 홈으로 (사주 동의를 안 하면 운명 카드는 서버에 안 남아서, 다른 기기·초기화 뒤에 입구로 돌아가던 문제)
    try { if (localStorage.getItem('kt.consent') && (localStorage.getItem('kt.destiny') || localStorage.getItem('kt.auth'))) return 'App3_Home'; } catch (e) {}
    return 'App1C_Peek';
  }
};
