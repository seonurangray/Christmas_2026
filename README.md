# Christmas, in characters.

브라우저에서 감상하는 움직이는 ASCII 크리스마스 트리입니다. 별표, 점, 더하기 기호와 알파벳으로 입체 트리와 별, 장식, 눈을 그립니다.

## 실행

Node.js 22.12 이상이 필요합니다.

```sh
npm install
npm run dev
```

터미널에 표시되는 로컬 주소를 브라우저에서 여세요. 의존성을 설치한 뒤에는 폰트나 라이브러리 CDN 연결 없이 실행됩니다. `index.html` 파일을 직접 여는 대신 개발 서버를 사용하세요.

## 조작

- 트리를 드래그하거나, 트리에 키보드 포커스를 두고 좌우 방향키를 눌러 회전합니다.
- **잠시 멈추기 / 다시 반짝이기**: 회전·눈·반짝임을 함께 정지하거나 재생합니다.
- **클래식 / 골든 / 프로스트**: 트리의 색을 바꿉니다.
- **자동 회전 / 눈 내리기**: 각각의 효과를 켜거나 끕니다.
- **회전 속도**: 0.25배부터 2배까지 조절합니다.
- **처음으로**: 색상·움직임·속도·방향을 초기화합니다.
- **장면 저장**: 현재 트리를 배경이 포함된 PNG로 내려받습니다.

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
- `src/scene.js`: Three.js 카메라와 행렬을 이용한 입체 투영, 깊이를 고려한 Canvas 2D 문자 렌더링, PNG 저장
- `src/animation.js`: 재생·정지·속도와 시간 처리
- `src/main.js`: 화면과 사용자 조작
- `src/style.css`: 데스크톱·모바일 화면

WebGL 없이 Three.js의 입체 좌표 계산을 사용합니다. 문자들을 깊이 버퍼에 배치해 실제 글자로 그리며, 최대 30fps·픽셀 비율 최대 2로 렌더링합니다. 로그인이나 서버 저장 기능은 없습니다.

## 사용한 스킬과 글꼴

- [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design): 화면의 시각적 방향과 구성
- [CloudAI-X threejs-skills](https://github.com/CloudAI-X/threejs-skills): 카메라·좌표 변환·지오메트리·성능 지침
- 제목의 [Gowun Batang](https://github.com/google/fonts/tree/main/ofl/gowunbatang)은 사용 글자만 포함한 로컬 서브셋입니다. [SIL Open Font License](public/fonts/OFL.txt)를 함께 제공합니다.
