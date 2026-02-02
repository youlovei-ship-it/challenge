# Firebase Admin SDK 설정 가이드

Firebase Authentication 계정 자동 삭제 기능을 사용하려면 Firebase Admin SDK 설정이 필요합니다.

---

## 📋 준비물

- Firebase 프로젝트 (이미 있음)
- Firebase Console 접근 권한
- 5분 정도의 시간

---

## 🔧 설정 단계

### 1단계: Service Account Key 다운로드

1. **Firebase Console 접속**
   ```
   https://console.firebase.google.com/
   ```

2. **프로젝트 선택**
   - 본인의 프로젝트 선택 (student-challenge-72bdf)

3. **프로젝트 설정으로 이동**
   - 왼쪽 상단 ⚙️ (톱니바퀴) 클릭
   - "프로젝트 설정" 클릭

4. **서비스 계정 탭으로 이동**
   - 상단 탭에서 "서비스 계정" 클릭

5. **새 비공개 키 생성**
   - "새 비공개 키 생성" 버튼 클릭
   - 경고 창 → "키 생성" 클릭
   - JSON 파일 자동 다운로드됨 (예: `student-challenge-72bdf-firebase-adminsdk-xxxxx-xxxxxxxxxx.json`)

**⚠️ 중요:**
- 이 파일은 **절대 공유하지 마세요**
- GitHub에 **절대 업로드하지 마세요**
- 안전한 곳에 보관하세요

---

### 2단계: JSON 파일 내용 복사

1. **다운로드한 JSON 파일 열기**
   - 텍스트 에디터(메모장, VSCode 등)로 열기

2. **전체 내용 복사**
   ```json
   {
     "type": "service_account",
     "project_id": "student-challenge-72bdf",
     "private_key_id": "...",
     "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
     "client_email": "firebase-adminsdk-...@student-challenge-72bdf.iam.gserviceaccount.com",
     "client_id": "...",
     "auth_uri": "https://accounts.google.com/o/oauth2/auth",
     "token_uri": "https://oauth2.googleapis.com/token",
     "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
     "client_x509_cert_url": "..."
   }
   ```

3. **JSON을 한 줄로 압축** (줄바꿈 제거)
   - 온라인 도구 사용: https://www.text-utils.com/json-formatter/
   - 또는 VSCode에서:
     1. 전체 선택 (Ctrl+A)
     2. 복사 (Ctrl+C)
     3. 온라인 JSON Minifier에 붙여넣기
     4. Minify 버튼 클릭
     5. 결과 복사

   **압축된 결과 예시:**
   ```
   {"type":"service_account","project_id":"student-challenge-72bdf","private_key_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n","client_email":"...","client_id":"...","auth_uri":"...","token_uri":"...","auth_provider_x509_cert_url":"...","client_x509_cert_url":"..."}
   ```

---

### 3단계: .env.local 파일 수정

1. **프로젝트 폴더의 `.env.local` 파일 열기**
   ```
   student-challenge-platform/.env.local
   ```

2. **FIREBASE_SERVICE_ACCOUNT_KEY 설정**
   - 마지막에 다음과 같이 추가:
   ```env
   FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"student-challenge-72bdf",...}
   ```

   **⚠️ 주의:**
   - `=` 뒤에 **공백 없이** 바로 JSON 문자열 붙여넣기
   - JSON 전체를 **따옴표로 감싸지 마세요**
   - 줄바꿈 없이 **한 줄**로

3. **파일 저장**

---

### 4단계: 개발 서버 재시작

**이미 실행 중인 서버가 있다면 재시작:**

1. **터미널에서 Ctrl+C로 서버 중지**

2. **서버 재시작**
   ```bash
   npm run dev
   ```

---

## ✅ 테스트

### 자동 삭제 테스트

1. **관리자 페이지 접속**
   ```
   http://localhost:3001/admin
   ```

2. **테스트 학생 계정 생성**
   - 회원가입 페이지에서 테스트 계정 생성
   - 예: test@test.com / 123456

3. **관리자 페이지에서 삭제**
   - "삭제" 버튼 클릭
   - 확인 다이얼로그에서 이름 입력
   - 삭제 완료!

4. **Firebase Console에서 확인**
   - Authentication 탭 확인
   - 해당 계정이 사라졌는지 확인
   - ✅ 성공!

---

## 🎉 완료!

이제 학생 삭제 시 Firebase Authentication 계정도 자동으로 삭제됩니다!

**더 이상 Firebase Console에 수동으로 들어가서 삭제할 필요 없습니다!** 🚀

---

## ❌ 문제 해결

### 에러: "FIREBASE_SERVICE_ACCOUNT_KEY 환경 변수가 설정되지 않았습니다"

**원인:** `.env.local` 파일에 설정이 없거나 잘못됨

**해결:**
1. `.env.local` 파일 확인
2. `FIREBASE_SERVICE_ACCOUNT_KEY=` 뒤에 JSON 문자열이 있는지 확인
3. JSON이 한 줄로 압축되어 있는지 확인
4. 서버 재시작

### 에러: "Unexpected token" 또는 JSON parse 에러

**원인:** JSON 형식이 잘못됨

**해결:**
1. JSON 파일 내용을 다시 복사
2. 온라인 JSON Validator로 유효성 검사: https://jsonlint.com/
3. JSON을 한 줄로 압축 (줄바꿈 제거)
4. 다시 `.env.local`에 붙여넣기
5. 서버 재시작

### 에러: "관리자 권한이 없습니다"

**원인:** 관리자 이메일이 일치하지 않음

**해결:**
1. `.env.local`에서 `NEXT_PUBLIC_ADMIN_EMAILS` 확인
2. 로그인한 계정의 이메일과 일치하는지 확인
3. 서버 재시작

### JSON 파일을 잃어버렸어요

**해결:**
1. Firebase Console → 프로젝트 설정 → 서비스 계정
2. "새 비공개 키 생성" 버튼 클릭
3. 새 키 다운로드
4. 위의 설정 단계 반복

**참고:** 이전 키는 무효화되지 않으므로 여러 개의 키를 생성할 수 있습니다.

---

## 🔒 보안 주의사항

### ✅ 해야 할 것

- Service Account Key를 안전하게 보관
- `.env.local` 파일을 `.gitignore`에 추가 (이미 추가되어 있음)
- Vercel 배포 시 환경 변수로 등록

### ❌ 하지 말아야 할 것

- Service Account Key를 GitHub에 업로드
- Service Account Key를 다른 사람과 공유
- Service Account Key를 코드에 직접 하드코딩
- 공개된 곳에 키 노출

---

## 📚 추가 정보

- [Firebase Admin SDK 공식 문서](https://firebase.google.com/docs/admin/setup)
- [Service Account Key 보안 가이드](https://cloud.google.com/iam/docs/best-practices-for-managing-service-account-keys)
