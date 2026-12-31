# sairo-app

SAIRO 앱 (Expo SDK 58 · React Native 0.88 · expo-router). 사이로 Pick 글에서 장소를 저장하고 저장 탭에서 다시 연다.

## 실행

Node 22.18 이상, JDK 17, Android SDK(`ANDROID_HOME`)가 필요하다.

```bash
npm install
cp .env.example .env.local
npm run sample                              # 샘플 API (localhost:4010)
adb reverse tcp:4010 tcp:4010
npm run android -- --port 8082              # 빌드 · 설치 · Metro
```

검사: `npm run lint` · `npm run typecheck` · `npm test`

## 구조

| 위치 | 내용 |
|---|---|
| `src/app/` | 홈 · 저장 탭, 글 목록, 글 · 장소 · 글쓴이 · 영상 상세, 코스 |
| `src/lib/api.ts` | 화면이 쓰는 API 응답 칸 |
| `src/lib/persisted.ts` | 저장한 장소(`saved.ts`)와 코스(`courses.ts`)를 기기에 보존하고 화면들에 알린다 |
| `src/theme.ts` | 디자인 토큰 (cultural-fit-busan `docs/design/DESIGN.md` v3) |
| `scripts/sample-server.mjs` | API와 같은 모양으로 샘플 글 · 장소 · 영상을 돌려주는 서버 |

실제 서버를 쓰려면 `.env.local`의 `EXPO_PUBLIC_API_BASE`를 바꾸고 Metro를 다시 켠다.

## 브랜치

함께 리뷰하고 함께 되돌릴 작업을 PR 하나로 묶는다. PR마다 브랜치를 하나 쓰고, 앞 PR의 브랜치를 기준으로 쌓아 순서대로 머지한다.
