# K-TAROT

**한국의 이야기로 다시 그린 타로 22장.** 카드를 모으고, 오늘의 운을 읽고, 나만의 카드를 찾아가는 타로 서비스예요.

> **English**: K-TAROT is a tarot service with 22 cards redrawn from Korean stories. Developers from anywhere are welcome — see [CONTRIBUTING.en.md](CONTRIBUTING.en.md).

- 사이트: https://ktarot-nine.vercel.app
- **2026년 12월 23일** 사전예약 랜딩과 웹 베타를 함께 열어요.
- 2027년 1월부터 스토어 앱을 차례로 준비해요.

## 이 저장소는
K-TAROT이 **어떤 원칙으로, 어떻게 만들어지고 있는지** 투명하게 보여 드리는 공간이에요.
홈페이지와 앱의 **화면 코드**, 자동 검사, 안내 문서가 있어요.
카드 그림·영상·글꼴은 저작권 때문에 **같은 크기의 빈 그림**으로 바꾸거나 뺐어요. 서버(데이터베이스) 코드와 운영자 화면도 없어요.

## 바로 실행하기
설치할 것 없이 정적 파일이에요.

```bash
python3 -m http.server 8000 -d site
```

브라우저에서 `http://localhost:8000` (홈페이지), `http://localhost:8000/app/` (앱)을 열어요.
서버 주소가 비어 있어서 로그인 없이 이 기기에만 저장돼요. 실제 서비스에는 영향이 없어요.

| 폴더 | 내용 |
|---|---|
| `site/` | 홈페이지 |
| `site/app/` | 앱 화면 (`screens/` 화면, `js/` 공통 동작) |
| `tools/check.py` | 비밀 키·보안 규칙·문법 검사 |
| `tests/smoke.cjs` | 브라우저로 화면을 열어 보는 시험 |

## 문서

| 문서 | 내용 |
|---|---|
| [PRINCIPLES.md](PRINCIPLES.md) | 우리가 지키는 기본 원칙 |
| [SECURITY.md](SECURITY.md) | 보안 원칙과 취약점 신고 방법 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 의견·버그 제보로 함께 만드는 방법 |
| [CHANGELOG.md](CHANGELOG.md) | 바뀐 기록 |

## 함께하기
- **아이디어·버그**: [Issues](../../issues)에 남겨 주세요. 양식이 준비돼 있어요.
- **개발자**: 코드를 보고 PR을 보내 주세요. 순서는 [CONTRIBUTING.md](CONTRIBUTING.md#개발자로-함께하기)에 있어요.
- **보안 문제**: 공개 이슈 말고 [비공개 신고](../../security/advisories/new)로 알려 주세요.

## 투자자·파트너를 환영합니다 🃏
카드를 한 장 뽑아 보세요. 오늘의 카드는 **"파트너"**예요. 해석: 이 카드를 뽑은 분과 함께라면 어메이징한 일이 일어납니다.

K-TAROT은 한국 문화를 입힌 수집형 타로예요. 역사 인물, 단청, 산사의 세계관 속에서 카드를 뽑고, 모으고, 친구에게 선물해요.
우리는 타로를 세계가 즐기는 K-콘텐츠로 만들고 있어요.

이런 분들과 함께하고 싶어요.
- K-콘텐츠의 글로벌 가능성을 믿는 투자자
- 굿즈·캐릭터·브랜드 협업을 하고 싶은 기업
- 함께 만들고 싶은 개발자·작가·음악가

관심 있으시면 [Issues](../../issues)에 "Partnership"이라고 남겨 주세요. 운명처럼 답장드릴게요.

### Investors and partners welcome
Draw a card. Today's card is *The Partner*. Meaning: team up with us and something amazing happens.

K-TAROT is a collectible tarot wrapped in Korean culture. Draw, collect and gift cards inside a world of historic figures, dancheong colors and mountain temples. We are turning tarot into K-content the whole world can enjoy, like K-pop and K-dramas.

We'd love to hear from:
- Investors who believe in the global reach of K-content
- Brands interested in merchandise, character or co-marketing collaborations
- Developers, artists and musicians who want to build with us

Interested? Open an [issue](../../issues) titled "Partnership". We'll answer like it was meant to be.

## 만드는 방식
작은 팀이 AI(Claude)와 함께 만들어요. 사람이 쓴 것과 AI가 쓴 것을 **같은 기준**으로 검사하고,
모든 변경은 자동 검사(비밀 키·금지 코드·전체 화면 열기)를 통과해야 배포돼요.

## 저작권
카드 그림·캐릭터·로고는 작가 **타로제이**와 K-TAROT의 저작물이에요. 허락 없이 복제하거나 다른 곳에 쓸 수 없어요.
이 저장소의 코드와 문서도 K-TAROT에 권리가 있어요. 보고, 포크해서 PR을 보내는 것은 환영해요. 자세한 내용은 [LICENSE](LICENSE)에 있어요. 인용할 때는 출처를 밝혀 주세요.
