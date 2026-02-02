# 🚀 빠른 설정: 학생 자동 삭제 기능

학생 삭제 시 Firebase Authentication 계정도 자동으로 삭제되도록 설정하는 방법입니다.

---

## ⚡ 3단계 설정

### 1️⃣ Firebase Console에서 키 다운로드 (2분)

1. https://console.firebase.google.com/ 접속
2. 본인 프로젝트 선택
3. ⚙️ 클릭 → "프로젝트 설정"
4. 상단 "서비스 계정" 탭
5. **"새 비공개 키 생성"** 버튼 클릭
6. "키 생성" 확인
7. JSON 파일 자동 다운로드 ✅

**⚠️ 이 파일은 절대 공유하지 마세요!**

---

### 2️⃣ JSON을 한 줄로 변환 (1분)

#### 방법 A: 온라인 도구 (추천)

1. https://codebeautify.org/jsonminifier 접속
2. 다운로드한 JSON 파일 내용 복사
3. 왼쪽 칸에 붙여넣기
4. "Minify" 버튼 클릭
5. 오른쪽 결과 복사 ✅

#### 방법 B: VSCode

1. JSON 파일을 VSCode로 열기
2. 확장 프로그램 "Prettier" 설치
3. `Ctrl+Shift+P` → "Format Document"
4. 전체 선택 후 복사
5. 온라인 Minifier 사용 (방법 A)

**결과 예시:**
```
{"type":"service_account","project_id":"student-challenge-72bdf","private_key_id":"abc123...","private_key":"-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFA...\n-----END PRIVATE KEY-----\n","client_email":"firebase-adminsdk-xxxxx@student-challenge-72bdf.iam.gserviceaccount.com",...}
```

---

### 3️⃣ .env.local에 붙여넣기 (1분)

1. **프로젝트 폴더에서 `.env.local` 파일 열기**

2. **파일 맨 아래에 다음 추가:**
   ```env
   # Firebase Admin SDK
   FIREBASE_SERVICE_ACCOUNT_KEY=여기에_압축된_JSON_붙여넣기
   ```

3. **예시 (실제 값 사용):**
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"student-challenge-72bdf",...전체내용...}
   ```

4. **⚠️ 주의사항:**
   - `=` 뒤에 공백 없이 바로 JSON 붙여넣기
   - 따옴표로 감싸지 마세요
   - 줄바꿈 없이 한 줄로

5. **파일 저장** (Ctrl+S)

---

### 4️⃣ 서버 재시작

**터미널에서:**
```bash
# 1. 현재 서버 중지 (Ctrl+C)
# 2. 재시작
npm run dev
```

---

## ✅ 테스트

### 삭제 테스트

1. **관리자 페이지 접속**
   ```
   http://localhost:3001/admin
   ```

2. **학생 삭제**
   - 아무 학생의 "삭제" 버튼 클릭
   - 이름 입력 후 확인

3. **결과 확인**
   - ✅ "학생이 완전히 삭제되었습니다. (Firebase Authentication 계정 포함)"
   - ❌ "Firebase Console에서 삭제해주세요" 메시지 안 나옴!

4. **Firebase Console 확인** (선택사항)
   - Authentication 탭에서 해당 계정이 사라졌는지 확인

---

## 🎉 완료!

이제 학생 삭제가 완전 자동화되었습니다! 🚀

**더 이상 수동으로 Firebase Console에 들어갈 필요 없습니다!**

---

## ❌ 문제가 생겼다면?

### 에러: "환경 변수가 설정되지 않았습니다"

**해결:**
1. `.env.local` 파일에 `FIREBASE_SERVICE_ACCOUNT_KEY=` 있는지 확인
2. JSON이 올바르게 붙여넣기 되었는지 확인
3. 서버 재시작 (`Ctrl+C` → `npm run dev`)

### 에러: "JSON parse error"

**해결:**
1. JSON을 다시 복사
2. https://jsonlint.com/ 에서 유효성 검사
3. JSON Minifier로 한 줄로 압축
4. `.env.local`에 다시 붙여넣기
5. 서버 재시작

### 에러: "관리자 권한이 없습니다"

**해결:**
1. 로그인한 이메일 확인
2. `.env.local`의 `NEXT_PUBLIC_ADMIN_EMAILS` 확인
3. 이메일이 일치하는지 확인

---

## 📖 상세 가이드

더 자세한 설명이 필요하면:
```
docs/FIREBASE_ADMIN_SETUP.md
```
파일을 참고하세요!
