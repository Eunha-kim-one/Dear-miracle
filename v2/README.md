# Dear Miracle v2

React와 Firebase로 옮긴 동아리용 데스크톱 웹 앱이다. 아래 명령은 모두 `v2`에서 실행한다.

## 로컬에서 열기

```powershell
npm ci
npm ci --prefix functions
npm run preview:local
```

`.env.example`에 나열한 웹 앱 설정과 공개 VAPID 키를 `.env.development.local`에 넣는다. 이미 파일이 있으면 기존 설정을 유지한다. 개인 키나 서비스 계정 JSON은 VITE 변수에 넣지 않는다.

- `npm run dev`는 React 개발용이다. 여기서는 서비스 워커를 등록하지 않는다.
- `npm run preview:local`은 개발용 Firebase 설정으로 빌드한 뒤 미리보기를 시작한다. 기본 주소는 [localhost:4173](http://localhost:4173/)이다. 같은 프로젝트의 서버가 이미 최신 빌드를 제공 중이면 주소를 출력하고 종료한다. 이때 브라우저에서 새로고침하면 된다.
- `npm run build`는 운영용이다. Vercel에서 루트 디렉터리를 `v2`, 결과 디렉터리를 `dist`로 지정하고 운영 프로젝트의 환경변수 7개를 지정한다. 개발용 설정은 자동으로 사용하지 않는다.

## 사용법

- Google 로그인 후 닉네임을 등록한다. 하단 닉네임을 누르면 변경할 수 있다. 기존 글과 쪽지에는 작성 당시 이름이 남는다.
- 게시판에서 작성자에게 쪽지를 보내면 해당 글이 연결된다. 대화 목록에는 최근 메시지와 읽지 않은 개수가 표시된다.
- 창을 최소화한 뒤 같은 아이콘을 누르면 작성 중이던 내용을 이어갈 수 있다. 모바일은 가장 앞의 창 하나를 표시한다.
- 사진첩은 기존 사진 9장을 모아 보여준다. 사진을 배경으로 지정하거나 기존 YouTube 재생목록 링크를 열 수 있다. 배경과 메모는 이 브라우저에 저장된다.

## 알림과 서버

1. 사용자가 알림 설정을 누르고 브라우저에서 동의하면 FCM 기기 식별자(FID)와 로그인 UID를 `pushDevices/{fid}`에 연결한다. 알림 끄기와 로그아웃 시 등록을 해제한다.
2. 앱을 열어 둔 동안에는 Firestore의 첫 서버 응답 이후 새로 들어온 읽지 않은 쪽지만 알린다. 앱이 보이면 화면 안내를, 탭이 숨겨져 있으면 시스템 알림을 요청한다. 브라우저가 탭을 중지하면 실시간 구독도 중단될 수 있다.
3. 창을 닫은 뒤 수신하려면 Cloud Functions의 `notifyNewMessage`가 배포돼 있어야 한다. 새 쪽지의 수신자 기기만 조회하고 본문과 발신자 이름을 제외한 데이터 메시지를 보낸다. 알림을 누르면 메신저가 열린다. 지원 여부는 기기와 브라우저 설정에 따라 달라진다.
4. 프리캐시는 정적 파일에만 적용한다. 오프라인 로그인과 Firestore의 전체 기록을 보장하지 않는다.

### 개발 프로젝트 배포

대상은 `dear-miracle-v2-dev`이며 기본 DB와 함수 위치는 서울(`asia-northeast3`)이다. 함수 런타임은 Node.js 22다. Firebase CLI 인증 및 [Cloud Functions 배포 요건](https://firebase.google.com/docs/functions/get-started)을 확인한다. Blaze 요금제에서 비용이 발생할 수 있다.

```powershell
npm run deploy:push:dev
```

위 명령은 발송 함수 하나만 대상으로 한다. 규칙을 변경한 경우에는 에뮬레이터 테스트 후 별도로 `npx firebase deploy --only firestore:rules --project dear-miracle-v2-dev`를 실행한다. 실제 알림 검증에는 동의한 테스트 계정 두 개를 사용한다. 수신 계정에서 알림을 켠 뒤 전경, 숨긴 탭, 닫힌 창, 등록 해제 순서로 확인한다.

[FCM 웹 등록](https://firebase.google.com/docs/cloud-messaging/web/get-started)과 [Admin SDK의 FID 전송](https://firebase.google.com/docs/cloud-messaging/send/admin-sdk)을 사용한다.

## 검사

```powershell
npm run lint
npm test
npm run test:emulator
```

에뮬레이터는 Java와 로컬 8080 포트를 사용한다. 테스트 프로젝트는 `demo-dear-miracle`이며 FCM 발송은 테스트 대역으로 검증한다.

## 기존 데이터

구버전의 닉네임은 계정 소유권을 입증하지 않는다. 게시글의 `authorUid`, 메시지의 `fromUid`와 `toUid`는 본인 확인이 끝난 매핑이 있을 때만 이관한다. 기존 알림 토큰과 브라우저의 관리자 표시는 승계하지 않는다. 과거 메시지를 가져올 경우 발송 함수가 동작하지 않는 상태에서 이관해 과거 쪽지에 대한 알림이 발생하지 않도록 한다.
