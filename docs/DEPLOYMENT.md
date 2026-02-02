# 배포 가이드 (Deployment Guide)

이 문서는 학생 챌린지 학습관리 플랫폼을 Vercel에 배포하고 GitHub에 업로드하는 전체 과정을 초보자도 따라할 수 있도록 단계별로 설명합니다.

---

## 📋 사전 준비

배포 전에 다음 항목들을 준비해주세요:

- [x] Firebase 프로젝트 생성
- [x] GitHub 계정
- [x] Vercel 계정
- [x] Git 설치 (로컬 컴퓨터)
- [x] Node.js 18 이상 설치

---

## 1단계: Firebase 프로젝트 설정

### 1-1. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름 입력 (예: `student-challenge-platform`)
4. Google Analytics는 선택사항 (비활성화 가능)
5. "프로젝트 만들기" 클릭

### 1-2. 웹 앱 등록

1. Firebase 프로젝트 대시보드에서 "웹" 아이콘 (</>) 클릭
2. 앱 닉네임 입력 (예: `Student Challenge Web`)
3. Firebase Hosting은 체크하지 않아도 됨 (Vercel 사용)
4. "앱 등록" 클릭
5. **Firebase 설정 정보를 복사해두세요** (나중에 환경변수로 사용)

```javascript
// 이런 형태의 정보가 나옵니다 (복사해두세요)
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "student-challenge-xxx.firebaseapp.com",
  projectId: "student-challenge-xxx",
  storageBucket: "student-challenge-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

### 1-3. Authentication 설정

1. Firebase Console 왼쪽 메뉴에서 "Authentication" 클릭
2. "시작하기" 클릭
3. "로그인 방법" 탭 선택
4. "이메일/비밀번호" 클릭
5. **"사용 설정"** 토글 ON
6. "저장" 클릭

### 1-4. Firestore Database 생성

1. Firebase Console 왼쪽 메뉴에서 "Firestore Database" 클릭
2. "데이터베이스 만들기" 클릭
3. **"프로덕션 모드에서 시작"** 선택 (보안 규칙 직접 설정)
4. Cloud Firestore 위치 선택: `asia-northeast3` (서울) 권장
5. "사용 설정" 클릭

### 1-5. Firestore Security Rules 배포

1. Firestore Database 페이지에서 "규칙" 탭 클릭
2. 프로젝트의 `firestore.rules` 파일 내용을 복사
3. Firebase Console의 규칙 편집기에 붙여넣기
4. "게시" 클릭

또는 Firebase CLI로 배포:

```bash
# Firebase CLI 설치 (전역)
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 초기화
firebase init firestore

# Firestore Rules 배포
firebase deploy --only firestore:rules
```

---

## 2단계: 로컬 환경 설정 및 테스트

### 2-1. 환경변수 파일 생성

프로젝트 루트에 `.env.local` 파일을 생성하고 Firebase 설정 정보를 입력합니다.

```bash
# .env.local 파일 생성 (윈도우 PowerShell)
Copy-Item .env.example .env.local

# 또는 Mac/Linux
cp .env.example .env.local
```

`.env.local` 파일을 열어서 Firebase 정보를 입력합니다:

```env
# Firebase Configuration (1-2단계에서 복사한 정보 입력)
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=student-challenge-xxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=student-challenge-xxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=student-challenge-xxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Admin Emails (관리자 이메일 - 쉼표로 구분)
NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com,teacher@example.com
```

**중요**: 관리자 이메일을 본인의 이메일로 변경하세요!

### 2-2. 의존성 설치

```bash
npm install
```

### 2-3. 로컬 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속하여 정상 작동하는지 확인합니다.

#### 테스트 체크리스트:
- [ ] 회원가입 페이지 접속 가능
- [ ] 회원가입 성공
- [ ] 로그인 성공
- [ ] 대시보드 접속 가능
- [ ] AI-900 체크리스트 동작
- [ ] 작품 제출 가능
- [ ] 인프런 기록 작성 가능
- [ ] 로그아웃 가능

---

## 3단계: GitHub에 코드 업로드

### 3-1. GitHub 저장소 생성

1. [GitHub](https://github.com/)에 로그인
2. 우측 상단 "+" 버튼 클릭 → "New repository"
3. Repository name: `student-challenge-platform`
4. Public 또는 Private 선택
5. **"Initialize this repository with a README" 체크 해제** (이미 로컬에 있음)
6. "Create repository" 클릭
7. **저장소 URL 복사** (예: `https://github.com/username/student-challenge-platform.git`)

### 3-2. Git 초기화 및 커밋

프로젝트 폴더에서 터미널을 열고 다음 명령어를 실행합니다:

```bash
# Git 초기화 (아직 안 했다면)
git init

# 모든 파일 스테이징
git add .

# 첫 커밋
git commit -m "Initial commit: 학생 챌린지 학습관리 플랫폼"

# 기본 브랜치 이름을 main으로 설정
git branch -M main

# 원격 저장소 추가 (3-1에서 복사한 URL 사용)
git remote add origin https://github.com/username/student-challenge-platform.git

# GitHub에 푸시
git push -u origin main
```

**참고**: `.gitignore` 파일이 있어서 `.env.local` 파일은 자동으로 제외됩니다 (보안).

---

## 4단계: Vercel에 배포

### 4-1. Vercel 계정 생성 및 연동

1. [Vercel](https://vercel.com/)에 접속
2. "Sign Up" 클릭
3. **"Continue with GitHub"** 선택 (GitHub 계정으로 로그인)
4. Vercel에 GitHub 접근 권한 부여

### 4-2. 프로젝트 배포

#### 방법 1: Vercel 웹사이트에서 배포 (권장)

1. Vercel 대시보드에서 "Add New..." → "Project" 클릭
2. "Import Git Repository" 섹션에서 GitHub 저장소 선택
   - 저장소가 안 보이면 "Adjust GitHub App Permissions" 클릭
3. `student-challenge-platform` 저장소 선택 → "Import" 클릭
4. Configure Project 페이지에서:
   - **Framework Preset**: Next.js (자동 감지됨)
   - **Root Directory**: `./` (기본값)
   - **Build Command**: `npm run build` (기본값)
   - **Output Directory**: `.next` (기본값)

5. **Environment Variables** 섹션 펼치기
6. `.env.local` 파일의 내용을 하나씩 추가:
   
   | Name | Value |
   |------|-------|
   | NEXT_PUBLIC_FIREBASE_API_KEY | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_FIREBASE_PROJECT_ID | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_FIREBASE_APP_ID | (Firebase에서 복사한 값) |
   | NEXT_PUBLIC_ADMIN_EMAILS | admin@example.com,teacher@example.com |

7. "Deploy" 클릭
8. 배포 완료 대기 (1-2분 소요)
9. **배포 완료!** 🎉
   - Vercel이 제공하는 URL로 접속 가능 (예: `https://student-challenge-platform.vercel.app`)

#### 방법 2: Vercel CLI로 배포

```bash
# Vercel CLI 설치
npm install -g vercel

# 로그인
vercel login

# 배포
vercel

# 프로덕션 배포
vercel --prod
```

---

## 5단계: 도메인 설정 (선택사항)

### 5-1. 커스텀 도메인 연결

자신의 도메인이 있다면 Vercel에 연결할 수 있습니다.

1. Vercel 프로젝트 대시보드에서 "Settings" 탭 클릭
2. 왼쪽 메뉴에서 "Domains" 클릭
3. 도메인 입력 (예: `challenge.example.com`)
4. "Add" 클릭
5. DNS 설정 안내에 따라 도메인 제공업체에서 DNS 레코드 추가
6. 완료!

---

## 6단계: Firebase Authentication 도메인 허용

배포된 Vercel URL을 Firebase에 등록해야 합니다.

1. Firebase Console → Authentication → Settings
2. "승인된 도메인" 섹션으로 스크롤
3. "도메인 추가" 클릭
4. Vercel URL 입력 (예: `student-challenge-platform.vercel.app`)
5. "추가" 클릭

---

## 7단계: 배포 후 테스트

배포된 사이트에서 다음 항목을 테스트합니다:

- [ ] 사이트 정상 로드
- [ ] 회원가입 성공
- [ ] 로그인 성공
- [ ] 대시보드 정상 작동
- [ ] AI-900 체크리스트 동작
- [ ] 작품 제출 및 조회
- [ ] 인프런 기록 작성 및 조회
- [ ] 관리자 계정으로 학생 목록 조회 (관리자 이메일로 가입 후)

---

## 8단계: 지속적 배포 (CI/CD)

Vercel은 GitHub와 연동되어 있어서 자동 배포가 설정됩니다.

### 자동 배포 과정:
1. 코드 수정
2. Git 커밋 및 푸시
```bash
git add .
git commit -m "수정 내용"
git push
```
3. **Vercel이 자동으로 감지하고 배포** (1-2분 소요)
4. 배포 완료 후 자동으로 사이트 업데이트

### 배포 로그 확인:
- Vercel 대시보드 → 프로젝트 선택 → "Deployments" 탭

---

## 9단계: 환경변수 업데이트

환경변수를 변경해야 하는 경우:

1. Vercel 프로젝트 대시보드 → "Settings" 탭
2. 왼쪽 메뉴에서 "Environment Variables" 클릭
3. 변경할 변수의 "Edit" 버튼 클릭
4. 값 수정 후 "Save" 클릭
5. **재배포 필요** → "Deployments" 탭에서 "Redeploy" 클릭

---

## 문제 해결 (Troubleshooting)

### 문제 1: Firebase 연결 오류

**증상**: "Firebase: Error (auth/configuration-not-found)"

**해결**:
- `.env.local` 파일의 모든 Firebase 환경변수가 정확한지 확인
- Vercel의 Environment Variables에 모든 값이 입력되어 있는지 확인
- Vercel에서 재배포 (Redeploy)

### 문제 2: 로그인 후 에러

**증상**: 로그인은 되지만 페이지 로드 실패

**해결**:
- Firestore Security Rules가 올바르게 배포되었는지 확인
- Firebase Console → Firestore Database → 규칙 탭에서 확인

### 문제 3: 관리자 권한 안 됨

**증상**: 관리자 이메일로 가입했는데 학생 페이지로 이동

**해결**:
- `NEXT_PUBLIC_ADMIN_EMAILS` 환경변수에 이메일이 정확히 입력되어 있는지 확인
- 이메일 주소는 **정확히 일치**해야 함 (공백 주의)
- Vercel에서 환경변수 수정 후 재배포

### 문제 4: 빌드 에러

**증상**: Vercel 배포 시 빌드 실패

**해결**:
- Vercel 배포 로그 확인
- 로컬에서 `npm run build` 실행하여 에러 확인
- TypeScript 에러인 경우 코드 수정 후 다시 푸시

### 문제 5: 페이지가 404

**증상**: 특정 페이지가 404 Not Found

**해결**:
- Next.js App Router 구조 확인
- 파일 이름과 경로가 올바른지 확인
- 동적 라우트 `[id]`가 폴더로 되어 있는지 확인

---

## 추가 리소스

- [Next.js 공식 문서](https://nextjs.org/docs)
- [Firebase 공식 문서](https://firebase.google.com/docs)
- [Vercel 공식 문서](https://vercel.com/docs)
- [Git 기초 가이드](https://git-scm.com/book/ko/v2)

---

## 배포 체크리스트

배포 전 최종 확인:

- [ ] Firebase 프로젝트 생성 완료
- [ ] Authentication 활성화 (이메일/비밀번호)
- [ ] Firestore Database 생성
- [ ] Firestore Security Rules 배포
- [ ] `.env.local` 파일 작성 (로컬)
- [ ] 로컬에서 정상 작동 확인
- [ ] GitHub 저장소 생성
- [ ] 코드를 GitHub에 푸시
- [ ] Vercel 계정 생성 및 GitHub 연동
- [ ] Vercel에 환경변수 입력
- [ ] Vercel에 배포
- [ ] Firebase에 Vercel 도메인 추가
- [ ] 배포된 사이트에서 모든 기능 테스트

---

축하합니다! 🎉 학생 챌린지 학습관리 플랫폼이 성공적으로 배포되었습니다.
