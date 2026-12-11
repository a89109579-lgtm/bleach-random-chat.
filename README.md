# 블리치 랜챗 프로젝트

- `public/index.html`: 사진을 참고한 첫 화면 및 채팅 UI
- `public/manga-panel.jpg`: 첫 화면 이미지
- `package.json`: Node.js 패키지 설정
- `server.js`: Socket.IO 기반 실제 이용자 랜덤 매칭 서버

## 실행
Node.js 환경에서 `npm install` 후 `npm start`, 브라우저에서 `http://localhost:3000` 접속.

## 배포
GitHub는 파일 저장소이며 GitHub Pages는 Node 서버를 실행하지 못합니다. 실제 매칭을 쓰려면 `server.js`를 실행할 수 있는 Node 호스팅(Render 등)에 배포해야 합니다. GitHub Pages만으로는 실시간 매칭이 되지 않습니다.
