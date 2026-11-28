# Christmas, in characters.

화면 가득 펼쳐지는 따뜻한 ASCII 크리스마스 방입니다. 트리 전구, 벽난로, 커튼 달린 창문과 창밖의 눈, 리스와 양말, 작은 CRT TV와 디지털 시계, 러그와 찻잔 테이블을 표현했습니다. 넓은 화면의 양옆에는 책장·의자·스탠드가, 세로 화면의 위아래에는 조명·매달린 별·나무 바닥과 선물이 이어집니다.

디지털 시계는 접속한 기기의 **실제 현지 시각을 24시간 형식(HH:mm)**으로 표시합니다. 장면을 일시정지해도 시계는 현재 시각으로 갱신됩니다. 벽난로의 불꽃과 불티, 창밖의 눈, 전구와 촛불, TV 화면과 찻잔의 김은 장면 재생 상태에 따라 움직입니다.

[참고 영상](https://www.instagram.com/reel/DgKskOKBGZ1/)의 따뜻한 실내 분위기를 참고해 코드로 새로 그린 장면입니다. 외부 이미지·영상·음원 파일을 불러오지 않습니다.

## 실행

Node.js 22.12 이상이 필요합니다.

```sh
npm install
npm run dev
```

터미널에 표시되는 로컬 주소를 브라우저에서 여세요. 의존성을 설치한 뒤에는 폰트나 라이브러리 CDN 연결 없이 실행됩니다. `index.html` 파일을 직접 여는 대신 개발 서버를 사용하세요.

## 조작

- 장면을 드래그하거나, 키보드 포커스를 두고 좌우 방향키를 누르면 트리 장식의 방향을 바꿀 수 있습니다.
- 아래쪽 재생·정지 아이콘으로 불꽃·눈·전구·TV·찻잔의 김을 함께 정지하거나 재생합니다.
- 초록·금색·하늘색 점으로 클래식·골든·프로스트 색상을 선택합니다.
- 눈송이 아이콘으로 창밖의 눈을 켜거나 끕니다.
- 설정 아이콘을 열면 자동 회전, 회전 속도(0.25–2배), 처음으로 기능을 사용할 수 있습니다.
- 내려받기 아이콘으로 실제 시각과 주변 소품을 포함한 현재 방 장면을 PNG로 저장합니다.

시스템의 동작 줄이기 설정을 사용하면 정지된 장면으로 시작합니다. 재생 버튼을 누르면 움직입니다. 다른 탭으로 이동하면 애니메이션 처리를 멈춥니다.

## 빌드와 검증

```sh
npm test             # 애니메이션 상태와 입체 문자 구조
npm run test:browser # Chrome에서 실제 조작, 움직임, 저장, 반응형 검증
npm run build        # 배포용 정적 파일을 dist/에 생성
npm run preview      # 빌드 결과 확인
```

브라우저 테스트는 설치된 Google Chrome을 사용합니다. 다른 환경에서는 `playwright.config.js`의 `launchOptions.channel`을 변경하세요. 빌드는 상대 경로를 사용하므로 정적 호스팅의 하위 디렉터리에도 올릴 수 있습니다.

## GitHub Pages 배포

자동 배포 설정은 `.github/workflows/deploy.yml`에 있습니다. `main` 브랜치에 푸시하면 GitHub Actions가 의존성 설치 → 단위 테스트 → 빌드 → Pages 배포를 순서대로 실행합니다.

1. [레포의 Settings → Pages](https://github.com/seonurangray/Christmas_2026/settings/pages)를 엽니다.
2. **Build and deployment → Source**를 **GitHub Actions**로 선택합니다.
3. 현재 파일들을 커밋하고 `main` 브랜치에 푸시합니다. `node_modules/`와 `dist/`는 올리지 않습니다.
4. [Actions 탭](https://github.com/seonurangray/Christmas_2026/actions)에서 **Deploy Christmas to GitHub Pages**가 성공하는지 확인합니다. 필요하면 **Run workflow**로 다시 실행할 수 있습니다.

배포가 성공한 뒤 기본 주소는 **https://seonurangray.github.io/Christmas_2026/** 입니다. 이후 `main`에 변경사항을 푸시하면 자동으로 갱신됩니다. 별도의 배포 토큰은 필요하지 않습니다.

시스템 Git이 Xcode 라이선스 오류로 실행되지 않는 경우, Xcode를 열어 라이선스 동의를 완료하거나 GitHub Desktop의 내장 Git으로 커밋·푸시할 수 있습니다.

## 구성

- `src/geometry.js`: 가지·장식·별·나무줄기·바닥의 ASCII 점 구름
- `src/scene.js`: 색상과 밝기를 ASCII 문자로 변환하는 글리프 아틀라스, 렌더링과 PNG 저장
- `src/room-art.js`: 벽지·커튼·벽난로·가구·리스·러그 등 방의 고정된 구조
- `src/room-motion.js`: 불꽃·눈·전구·TV·시계·찻잔의 김과 Three.js 행렬을 이용한 트리 장식 회전
- `src/room-layout.js`: 화면 크기에 맞춰 방 전체가 들어가는 배치
- `src/room-surroundings.js`: 화면 여백에 이어지는 벽지·바닥·책장·의자·장식 조명
- `src/room-clock.js`: 기기 현지 시각의 24시간 표시와 디지털 숫자
- `src/animation.js`: 재생·정지·속도와 시간 처리
- `src/main.js`: 화면과 사용자 조작
- `src/style.css`: 데스크톱·모바일 화면

방의 고정된 그림은 미리 저장하고 움직이는 부분만 다시 그립니다. 이 그림을 작은 색상 격자로 샘플링한 뒤, 미리 만든 문자 아틀라스에서 글자를 골라 촘촘한 ASCII 질감으로 표현합니다. 약 30fps·픽셀 비율 최대 2로 렌더링하며, 모든 움직임은 하나의 시간 상태를 공유해 정지 시 함께 멈춥니다. 로그인이나 서버 저장 기능은 없습니다.

## 사용한 스킬

- [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design): 화면의 시각적 방향과 구성
- [CloudAI-X threejs-skills](https://github.com/CloudAI-X/threejs-skills): 카메라·좌표 변환·지오메트리·성능 지침
