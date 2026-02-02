# 🚀 배포 체크리스트

Vercel 배포 전에 확인해야 할 사항들입니다.

---

## ✅ 배포 전 필수 확인 사항

### 1️⃣ Firebase 설정 ✅
- [x] Firebase 프로젝트 생성 완료
- [x] Firebase Authentication 활성화
- [x] Firestore Database 생성
- [x] Firestore Security Rules 배포
- [ ] Firebase Service Account Key 다운로드 (학생 자동 삭제 기능 사용 시)

### 2️⃣ 환경 변수 준비 ✅
다음 환경 변수들을 Vercel에 등록해야 합니다:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Admin Configuration
NEXT_PUBLIC_ADMIN_EMAILS=youlovei@jbaihs.hs.kr

# Firebase Admin SDK (선택사항 - 학생 자동 삭제 기능 사용 시)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

### 3️⃣ 코드 빌드 테스트 ✅
```bash
npm run build
```
- [x] 빌드 성공 확인
- [x] TypeScript 타입 에러 없음
- [x] ESLint 경고 확인

### 4️⃣ Firestore Security Rules 배포 ✅
```bash
# Firebase CLI 설치 (처음 한 번만)
npm install -g firebase-tools

# Firebase 로그인
firebase login

# Firestore Rules 배포
firebase deploy --only firestore:rules
```

### 5️⃣ GitHub 저장소 준비 ✅
- [ ] GitHub에 코드 업로드
- [ ] .env.local 파일이 .gitignore에 포함되어 있는지 확인 (보안)
- [ ] README.md 작성

---

## 📋 Vercel 배포 단계별 가이드

### Step 1: Vercel 계정 생성
1. https://vercel.com 접속
2. "Sign Up" 클릭
3. GitHub 계정으로 로그인

### Step 2: 새 프로젝트 생성
1. Vercel 대시보드에서 "Add New..." → "Project" 클릭
2. GitHub 저장소 연결
3. 저장소 선택: `student-challenge-platform`

### Step 3: 프로젝트 설정
1. **Framework Preset:** Next.js (자동 감지됨)
2. **Root Directory:** `.` (기본값)
3. **Build Command:** `npm run build` (기본값)
4. **Output Directory:** `.next` (기본값)

### Step 4: 환경 변수 설정 ⚠️ 중요!
1. "Environment Variables" 섹션 펼치기
2. 다음 변수들을 하나씩 추가:

```
이름: NEXT_PUBLIC_FIREBASE_API_KEY
값: AIzaSy... (Firebase Console에서 복사)

이름: NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
값: student-challenge-72bdf.firebaseapp.com

이름: NEXT_PUBLIC_FIREBASE_PROJECT_ID
값: student-challenge-72bdf

이름: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
값: student-challenge-72bdf.firebasestorage.app

이름: NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
값: 285926126383

이름: NEXT_PUBLIC_FIREBASE_APP_ID
값: 1:285926126383:web:...

이름: NEXT_PUBLIC_ADMIN_EMAILS
값: youlovei@jbaihs.hs.kr

# 선택사항 (학생 자동 삭제 기능)
이름: FIREBASE_SERVICE_ACCOUNT_KEY
값: {"type":"service_account",...}
```

**⚠️ 주의:**
- 각 변수마다 "Add" 버튼 클릭
- 모든 환경에 적용: Production, Preview, Development 모두 체크

### Step 5: 배포 시작
1. "Deploy" 버튼 클릭
2. 빌드 진행 상황 확인 (약 2-3분 소요)
3. 배포 완료! 🎉

### Step 6: 배포 URL 확인
```
https://student-challenge-platform.vercel.app
```
또는 Vercel이 자동으로 생성한 URL

---

## 🔧 배포 후 추가 설정

### Firebase Authentication 도메인 추가
1. Firebase Console → Authentication → Settings → Authorized domains
2. Vercel 배포 URL 추가:
   - `student-challenge-platform.vercel.app`
   - 또는 커스텀 도메인

### Firestore Composite Indexes 생성
학생 목록 조회 시 필요한 인덱스:
1. 앱 사용 중 인덱스 에러 발생 시
2. 에러 메시지의 링크 클릭
3. Firebase Console에서 자동 생성
4. 1-5분 대기

---

## ✅ 배포 확인 체크리스트

### 기본 기능 테스트
- [ ] 메인 페이지 접속
- [ ] 회원가입 (학생 계정)
- [ ] 로그인
- [ ] 대시보드 확인
- [ ] AI-900 강좌 추가
- [ ] 작품 제출
- [ ] 인프런 기록 작성
- [ ] CodeUp 제출
- [ ] 로그아웃

### 관리자 기능 테스트
- [ ] 관리자 계정으로 로그인
- [ ] 학생 목록 확인
- [ ] 학생 상세 정보 확인
- [ ] 학생 프로젝트 수정/삭제
- [ ] 학생 계정 삭제 (Service Account Key 설정한 경우)

### 보안 확인
- [ ] 학생은 다른 학생 데이터 접근 불가
- [ ] 비로그인 사용자는 대시보드 접근 불가
- [ ] 관리자만 관리자 페이지 접근 가능

---

## 🐛 문제 해결

### 빌드 실패
**원인:** TypeScript 타입 에러 또는 ESLint 에러

**해결:**
```bash
# 로컬에서 빌드 테스트
npm run build

# 에러 확인 및 수정
npm run lint
```

### 환경 변수 에러
**증상:** Firebase connection error, API key invalid 등

**해결:**
1. Vercel 대시보드 → 프로젝트 → Settings → Environment Variables
2. 모든 변수가 올바르게 입력되었는지 확인
3. 변수 수정 후 재배포:
   - Deployments 탭 → 최신 배포 → 세 점 메뉴 → "Redeploy"

### Firebase Authentication 에러
**증상:** "auth/unauthorized-domain" 에러

**해결:**
1. Firebase Console → Authentication → Settings → Authorized domains
2. Vercel 도메인 추가
3. 5분 정도 대기 후 재시도

### Firestore 접근 권한 에러
**증상:** "permission-denied" 에러

**해결:**
```bash
# Firestore Rules 재배포
firebase deploy --only firestore:rules
```

### 학생 삭제 기능 동작 안 함
**원인:** FIREBASE_SERVICE_ACCOUNT_KEY 환경 변수 미설정

**해결:**
1. `docs/QUICK_SETUP_ADMIN_DELETE.md` 참고
2. Service Account Key 생성
3. Vercel 환경 변수에 추가
4. 재배포

---

## 📊 성능 최적화 (선택사항)

### 이미지 최적화
현재 프로젝트는 이미지가 없으므로 해당 없음

### 빌드 캐싱
Vercel이 자동으로 처리

### CDN
Vercel이 자동으로 전 세계 CDN에 배포

---

## 🔄 재배포 방법

### 자동 배포 (권장)
1. GitHub에 코드 push
2. Vercel이 자동으로 빌드 및 배포
3. 배포 완료 알림 받기

### 수동 배포
1. Vercel 대시보드 → Deployments
2. 최신 배포 → 세 점 메뉴 → "Redeploy"

---

## 📱 커스텀 도메인 설정 (선택사항)

### 도메인 연결
1. Vercel 대시보드 → 프로젝트 → Settings → Domains
2. "Add" 버튼 클릭
3. 도메인 입력 (예: challenge.yourdomain.com)
4. DNS 설정 안내 따라하기

### Firebase 도메인 추가
1. Firebase Console → Authentication → Settings → Authorized domains
2. 커스텀 도메인 추가

---

## 🎉 배포 완료!

축하합니다! 🎊

**배포 URL:** https://your-project.vercel.app

**다음 단계:**
1. 학생들에게 URL 공유
2. 관리자 계정으로 로그인 테스트
3. 피드백 수집
4. 버그 수정 및 기능 개선

**문제가 생기면:**
- Vercel 대시보드에서 로그 확인
- Firebase Console에서 에러 확인
- `docs/` 폴더의 문서들 참고

---

## 📚 추가 문서

- **개발 가이드:** `docs/DEVELOPMENT.md`
- **데이터베이스 스키마:** `docs/DATABASE.md`
- **Firebase Admin 설정:** `docs/FIREBASE_ADMIN_SETUP.md`
- **빠른 설정:** `docs/QUICK_SETUP_ADMIN_DELETE.md`

---

## 💡 팁

### 비용 관리
- Vercel Free Tier: 월 100GB 대역폭 (30명 학생 충분)
- Firebase Free Tier: 일일 50,000 읽기 (충분)
- 비용 초과 시 이메일 알림 설정

### 백업
- Firestore 데이터 정기 백업 권장
- Firebase Console → Firestore → 내보내기

### 모니터링
- Vercel Analytics 활성화 (선택사항)
- Firebase Console에서 사용량 확인

---

**배포 성공을 기원합니다!** 🚀
