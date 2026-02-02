# 전북인공지능고등학교 방학중 학습 챌린지 플랫폼

> 전북인공지능고등학교 학생들의 방학 학습을 관리하는 플랫폼
> AI-900, 작품 제작, 인프런 수강, CodeUp 파이썬 문제 풀이 관리

---

## 📚 프로젝트 소개

전북인공지능고등학교 학생들의 방학 중 학습 진행 상황을 체크하고 관리하는 웹 플랫폼입니다.
- **학생**: 자신의 학습 기록을 추가하고 관리
- **관리자**: 모든 학생의 진행 상황을 한눈에 확인

---

## 🎯 주요 기능

### 학생 기능
- **AI-900 강좌 관리**
  - 수강한 강좌 제목과 날짜 직접 입력
  - 완료 체크 및 진행률 확인
  - 강좌 수정/삭제 가능

- **주간 작품 제출**
  - 주차별 작품 제출
  - Vercel 배포 URL 등록
  - 작품 수정/삭제

- **인프런 학습 기록**
  - 강의명 + 학습 내용 작성
  - 수강 날짜 기록
  - 기록 수정/삭제

- **CodeUp 파이썬 100제**
  - 문제 번호 (1-100)
  - 파이썬 코드 제출
  - 진행률 확인 (X/100)

### 관리자 기능
- **학생 관리 대시보드**
  - 전체 학생 목록 및 통계
  - 학생별 상세 진행 상황
  - 학생 계정 완전 삭제 (Firebase Auth + Firestore)

- **순위 시스템**
  - 전체 진도율 기반 순위
  - TOP 3 금/은/동 메달 표시

---

## 🛠 기술 스택

### Frontend
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS**

### Backend
- **Firebase Authentication** (이메일/비밀번호)
- **Firebase Firestore** (NoSQL 데이터베이스)
- **Firebase Admin SDK** (서버사이드 작업)

### Deployment
- **Vercel** (자동 배포)
- **GitHub** (버전 관리)

---

## 📁 프로젝트 구조

```
student-challenge-platform/
├── app/                      # Next.js App Router
│   ├── page.tsx             # 메인 페이지 (공개 대시보드)
│   ├── dashboard/           # 학생 대시보드
│   ├── auth/                # 로그인/회원가입
│   ├── ai900/               # AI-900 강좌 관리
│   ├── projects/            # 작품 제출
│   ├── inflearn/            # 인프런 기록
│   ├── codeup/              # CodeUp 100제
│   ├── admin/               # 관리자 페이지
│   └── api/                 # API Routes
├── components/              # 재사용 가능한 컴포넌트
├── contexts/                # React Context (인증)
├── lib/                     # 유틸리티 함수
│   └── firebase/            # Firebase 설정 및 함수
├── types/                   # TypeScript 타입 정의
├── docs/                    # 문서
└── public/                  # 정적 파일
```

---

## 🚀 로컬 개발 환경 설정

### 1. 필수 요구사항
- Node.js 18.17 이상
- npm 또는 yarn
- Firebase 프로젝트

### 2. 저장소 클론
```bash
git clone https://github.com/your-username/student-challenge-platform.git
cd student-challenge-platform
```

### 3. 의존성 설치
```bash
npm install
```

### 4. 환경 변수 설정
`.env.local` 파일 생성:
```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Admin Configuration
NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com

# Firebase Admin SDK (선택사항)
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

### 5. Firestore Security Rules 배포
```bash
# Firebase CLI 설치
npm install -g firebase-tools

# 로그인
firebase login

# Rules 배포
firebase deploy --only firestore:rules
```

### 6. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 http://localhost:3000 접속

---

## 📦 배포

### Vercel 배포 (권장)
1. GitHub에 코드 푸시
2. [Vercel](https://vercel.com)에서 프로젝트 import
3. 환경 변수 설정
4. 배포 완료!

**상세 가이드:** `DEPLOYMENT_CHECKLIST.md`

---

## 📖 문서

### 개발 가이드
- **`docs/DEVELOPMENT.md`** - 전체 개발 가이드
- **`docs/DATABASE.md`** - 데이터베이스 스키마 및 구조
- **`docs/DEPLOYMENT.md`** - 상세 배포 가이드

### 설정 가이드
- **`docs/FIREBASE_ADMIN_SETUP.md`** - Firebase Admin SDK 설정
- **`docs/QUICK_SETUP_ADMIN_DELETE.md`** - 학생 자동 삭제 기능 빠른 설정
- **`DEPLOYMENT_CHECKLIST.md`** - 배포 전 체크리스트

---

## 🎓 사용 방법

### 학생
1. 회원가입 (이메일 + 비밀번호)
2. 로그인
3. 대시보드에서 진행률 확인
4. 각 섹션(AI-900, 작품, 인프런, CodeUp)에서 기록 추가

### 관리자
1. 관리자 이메일로 회원가입
2. 로그인 (자동으로 관리자 권한 부여)
3. `/admin` 페이지에서 학생 관리
4. 학생별 상세 진행 상황 확인

---

## 🔐 보안

### 인증
- Firebase Authentication (이메일/비밀번호)
- 비밀번호 재설정 기능

### 권한 관리
- Firestore Security Rules로 접근 제어
- 학생: 본인 데이터만 읽기/쓰기
- 관리자: 모든 데이터 읽기, 특정 작업 쓰기

### 환경 변수
- `.env.local`은 Git에서 제외 (.gitignore)
- 중요 정보는 환경 변수로 관리

---

## 📊 데이터 구조

### Firestore Collections
```
users/{uid}
  ├── ai900Progress/{lectureId}
  ├── projects/{projectId}
  ├── inflearnLogs/{logId}
  └── codeupSubmissions/{submissionId}
```

**상세 스키마:** `docs/DATABASE.md`

---

## 🐛 문제 해결

### 빌드 에러
```bash
npm run build
```
에러 메시지 확인 후 수정

### Firebase 연결 에러
- `.env.local` 환경 변수 확인
- Firebase Console에서 설정 확인

### 권한 에러
- Firestore Rules 배포 확인
- 관리자 이메일 설정 확인

**더 많은 문제 해결:** `docs/DEVELOPMENT.md`

---

## 🤝 기여

이 프로젝트는 학교 내부 사용을 위한 프로젝트입니다.
버그 리포트나 기능 제안은 이슈로 등록해주세요.

---

## 📝 라이선스

이 프로젝트는 교육 목적으로 만들어졌습니다.

---

## 👥 제작자

- **학교**: 전북인공지능고등학교 (Jeonbuk AI High School)
- **관리자**: youlovei@jbaihs.hs.kr
- **목적**: 방학 학습 관리

---

## 🙏 감사의 말

- Firebase - 백엔드 인프라 제공
- Vercel - 무료 호스팅 제공
- Next.js - 훌륭한 React 프레임워크

---

## 📞 문의

문제가 있거나 도움이 필요하면:
- 이메일: youlovei@jbaihs.hs.kr
- GitHub Issues

---

**Happy Learning! 📚✨**
