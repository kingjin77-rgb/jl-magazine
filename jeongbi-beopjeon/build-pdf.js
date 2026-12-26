// ============================================================
// print.html → PDF 만드는 스크립트
// 실행:  node build-pdf.js
// 하는 일 3가지: ① 브라우저를 화면 없이 켠다 ② print.html 을 연다 ③ A4 PDF 로 저장한다
// ============================================================

// ----- 조절판 -----
const INPUT = "print.html";                          // 원본 파일 이름
const OUTPUT = "정비法典_매일실무_1주차.pdf";          // 만들 PDF 이름. 주차가 바뀌면 숫자만 교체
// 글꼴: Noto Sans KR · Noto Serif KR · Roboto Mono 가 컴퓨터에 깔려 있어야 원본과 같은 모양.
//       없으면 기본 글꼴로 대체되어 줄바꿈 위치가 달라질 수 있음 (README 「글꼴 설치」 참고)
// ----- 조절판 끝 -----

const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();           // ① 브라우저 켜기
  const page = await browser.newPage();
  await page.goto("file://" + path.join(__dirname, INPUT)); // ② 원본 열기
  await page.evaluate(() => document.fonts.ready);   // 글꼴이 다 준비될 때까지 대기

  // 쪽 넘침 검사: 한 쪽(297mm)에 글이 다 들어갔는지 확인
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll(".page")]
      .map((p, i) => ({ page: i + 1, over: p.scrollHeight - p.clientHeight }))
      .filter((x) => x.over > 1)
  );
  if (overflow.length) console.log("쪽 넘침 있음:", JSON.stringify(overflow));
  else console.log("쪽 넘침 없음");

  await page.pdf({                                   // ③ PDF 저장
    path: path.join(__dirname, OUTPUT),
    format: "A4",
    printBackground: true,                           // 바탕색까지 인쇄
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  await browser.close();
  console.log("저장 완료:", OUTPUT);
})();
