# 아이랑 어디 갈까

내 주변에서 아이와 갈 무료 행사, 박물관, 도서관, 놀이터 있는 공원을 찾는 웹사이트. 로그인이 필요 없다.

- `site/` 웹사이트. 찜과 설정은 보는 사람의 기기에만 저장된다.
- `scripts/fetch.mjs` 공공데이터를 받아 `site/data/`에 정리한다. 받지 못한 자료는 이전 것을 그대로 쓴다.
- `.github/workflows/update.yml` 매일 새벽 자료를 받고 GitHub Pages에 올린다.
- 시험: `node test/unit.mjs`. 화면 시험은 `test/ui.js`(가짜 자료는 `test/mock.mjs`).

## 처음 한 번 할 일
1. 공공데이터포털에서 자료를 활용신청한다: 15101578, 15013106, 15017323, 15013109, 15012890, 15138937(문화정보, 없어도 작동)
2. Settings > Secrets and variables > Actions 에 `DATA_GO_KR_KEY` 이름으로 인증키를 넣는다. 코드나 문서에는 적지 않는다.
3. (선택) 서울 열린데이터광장 인증키를 `SEOUL_KEY`로 넣으면 서울 행사가 들어온다.
4. Settings > Pages 의 Source 를 GitHub Actions 로 고른다.

## 자료와 조건
한국관광공사 국문 관광정보 서비스, 전국공연행사, 전국박물관미술관, 전국도서관, 전국도시공원 표준데이터, 한눈에보는문화정보(공공데이터포털). 날씨는 Open-Meteo(무료는 비상업용).
