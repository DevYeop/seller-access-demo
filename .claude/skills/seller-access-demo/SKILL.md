---
name: seller-access-demo
description: Run and verify this repository's seller access and buyer consent demo. Use when a student says 해줘, 실행해줘, 로컬에서 열어줘, or asks to check the consent withdrawal walkthrough.
---

# 로컬 데모 실행

1. 저장소 루트에서 `node --version`을 실행한다. Node.js 22 이상이면 바로 진행한다. 없다면 사용 가능한 설치 도구로 공식 Node.js LTS를 설치한다. 예를 들어 Windows에서 `winget`을 쓸 수 있으면 `winget install --id OpenJS.NodeJS.LTS -e`다. 설치 후 `node`가 보이는 새 셸에서 다시 확인한다. OS 설치 승인이나 관리자 입력이 필요하면 사용자에게 그 단계만 요청한다.
2. `node --test`를 실행한다. 외부 패키지를 설치할 필요가 없다. 실패했다면 오류를 확인하고 기존 코드와 설정을 기준으로 원인을 좁힌다.
3. `node server.js`를 백그라운드 실행으로 띄운다. 4173번 포트가 다른 앱에 사용 중이면 그 앱을 종료하지 말고 다른 포트를 지정한다. Node가 출력한 실제 로컬 URL을 사용한다.
4. 첫 화면이 열리는지 확인한다. 브라우저에서 **입점 판매자 → 구매자 → 공유 동의 철회 → 입점 판매자** 순서로 이동해 R-1042의 연락처 행과 서버 응답의 `contact`가 사라지는지 본다. 이후 **R-1043**에서 조회가 거절되는지 확인한다. 브라우저를 쓸 수 없으면 `node --test`로 서버 응답을 확인하고 브라우저 조작은 미확인이라고 알린다.
5. 학생에게 실행 URL을 전달한다. 실제 결제나 외부 계정 설정 없이 이 저장소의 가상 정보만 사용한다.
