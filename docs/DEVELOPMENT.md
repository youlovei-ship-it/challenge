# 개발 가이드 (Development Guide)

이 문서는 초보자가 프로젝트를 이해하고 개발하는 데 도움이 되는 가이드입니다.

---

## 📂 프로젝트 구조

```
student-challenge-platform/
├── app/                          # Next.js App Router (페이지)
│   ├── layout.tsx                # 루트 레이아웃
│   ├── page.tsx                  # 홈 페이지 (리다이렉트)
│   ├── globals.css               # 전역 스타일
│   ├── auth/                     # 인증 페이지
│   │   ├── login/page.tsx        # 로그인
│   │   └── signup/page.tsx       # 회원가입
│   ├── dashboard/page.tsx        # 학생 대시보드
│   ├── ai900/page.tsx            # AI-900 체크리스트
│   ├── projects/                 # 작품 관련 페이지
│   │   ├── page.tsx              # 작품 목록
│   │   ├── new/page.tsx          # 작품 작성
│   │   └── [id]/page.tsx         # 작품 상세
│   ├── inflearn/                 # 인프런 기록 페이지
│   │   ├── page.tsx              # 기록 목록
│   │   ├── new/page.tsx          # 기록 작성
│   │   └── [id]/page.tsx         # 기록 상세
│   └── admin/                    # 관리자 페이지
│       ├── page.tsx              # 학생 목록
│       └── students/[id]/page.tsx # 학생 상세
├── components/                   # 재사용 가능한 컴포넌트
│   ├── ui/                       # UI 컴포넌트
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Progress.tsx
│   │   └── Loading.tsx
│   └── layout/                   # 레이아웃 컴포넌트
│       └── Navbar.tsx
├── contexts/                     # React Context
│   └── AuthContext.tsx           # 인증 컨텍스트
├── lib/                          # 유틸리티 및 설정
│   ├── utils.ts                  # 공통 유틸리티 함수
│   └── firebase/                 # Firebase 관련
│       ├── config.ts             # Firebase 초기화
│       ├── auth.ts               # 인증 함수
│       ├── firestore.ts          # Firestore CRUD 함수
│       └── admin.ts              # 관리자 전용 함수
├── types/                        # TypeScript 타입 정의
│   └── index.ts
├── data/                         # 정적 데이터
│   └── ai900Lectures.ts          # AI-900 강좌 목록 (31개)
├── docs/                         # 프로젝트 문서
│   ├── FEATURES.md               # 기능 명세서
│   ├── UI_DESIGN.md              # 화면 설계
│   ├── DATABASE.md               # DB 스키마
│   ├── DEVELOPMENT.md            # 개발 가이드 (이 파일)
│   └── DEPLOYMENT.md             # 배포 가이드
├── public/                       # 정적 파일
├── .env.local                    # 환경변수 (git 제외)
├── .env.example                  # 환경변수 예시
├── .gitignore                    # Git 제외 파일
├── firestore.rules               # Firestore 보안 규칙
├── package.json                  # 의존성 관리
├── tsconfig.json                 # TypeScript 설정
├── tailwind.config.ts            # Tailwind CSS 설정
├── next.config.js                # Next.js 설정
└── README.md                     # 프로젝트 소개
```

---

## 🛠️ 기술 스택

### 프론트엔드
- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS** (스타일링)

### 백엔드
- **Firebase Authentication** (사용자 인증)
- **Firebase Firestore** (NoSQL 데이터베이스)

### 배포
- **Vercel** (프론트엔드 호스팅)
- **Firebase** (백엔드 서비스)

---

## 🚀 로컬 개발 시작하기

### 1. 사전 준비

- Node.js 18 이상
- npm 또는 yarn
- Git

### 2. 프로젝트 클론

```bash
git clone [your-repository-url]
cd student-challenge-platform
```

### 3. 의존성 설치

```bash
npm install
```

### 4. 환경변수 설정

`.env.example`을 복사하여 `.env.local` 생성:

```bash
cp .env.example .env.local
```

`.env.local` 파일을 열어서 Firebase 정보 입력 (자세한 내용은 [DEPLOYMENT.md](./DEPLOYMENT.md) 참고)

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

---

## 📝 개발 순서 (초보자용)

처음부터 만들 경우 다음 순서를 추천합니다:

### Phase 1: 프로젝트 설정 (1일차)
1. Next.js 프로젝트 생성
2. Tailwind CSS 설정
3. Firebase 프로젝트 생성 및 연동
4. 환경변수 설정
5. Git 초기화

### Phase 2: 인증 구현 (2일차)
1. Firebase Auth 설정
2. AuthContext 작성
3. 회원가입 페이지
4. 로그인 페이지
5. 로그아웃 기능

### Phase 3: 기본 레이아웃 (3일차)
1. Navbar 컴포넌트
2. 공통 UI 컴포넌트 (Button, Card, Input 등)
3. Loading 컴포넌트

### Phase 4: 학생 기능 (4-6일차)
1. 대시보드 페이지
2. AI-900 체크리스트
   - 강좌 목록 표시
   - 체크박스 토글 기능
3. 작품 제출
   - 목록, 작성, 상세, 수정, 삭제
4. 인프런 기록
   - 목록, 작성, 상세, 수정, 삭제

### Phase 5: 관리자 기능 (7일차)
1. 학생 목록 페이지
2. 학생 상세 페이지
3. 통계 표시

### Phase 6: 보안 및 배포 (8일차)
1. Firestore Security Rules 작성
2. GitHub 업로드
3. Vercel 배포
4. 테스트

---

## 🔧 주요 기능 구현 방법

### 1. 새로운 페이지 추가

Next.js App Router를 사용하므로 `app/` 폴더에 새 폴더와 `page.tsx` 파일을 생성합니다.

```typescript
// app/example/page.tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';

export default function ExamplePage() {
  const { user } = useAuth();

  return (
    <div>
      <Navbar />
      <main>
        <h1>Example Page</h1>
      </main>
    </div>
  );
}
```

### 2. Firestore에 데이터 저장

`lib/firebase/firestore.ts`에 함수를 추가합니다.

```typescript
import { collection, addDoc } from 'firebase/firestore';
import { db } from './config';

export async function createExample(uid: string, data: any) {
  const ref = collection(db, `users/${uid}/examples`);
  const docRef = await addDoc(ref, data);
  return docRef.id;
}
```

### 3. 새로운 UI 컴포넌트 추가

`components/ui/` 폴더에 새 컴포넌트를 생성합니다.

```typescript
// components/ui/Badge.tsx
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
  };

  return (
    <span className={cn('px-2 py-1 rounded text-sm font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}
```

---

## 🐛 디버깅 팁

### Firebase 연결 확인

```typescript
import { db, auth } from '@/lib/firebase/config';

console.log('Firestore:', db);
console.log('Auth:', auth);
```

### 사용자 인증 상태 확인

```typescript
import { useAuth } from '@/contexts/AuthContext';

const { user, loading } = useAuth();
console.log('Current user:', user);
console.log('Loading:', loading);
```

### Firestore 데이터 확인

Firebase Console → Firestore Database에서 직접 확인

---

## 📚 코드 스타일 가이드

### 컴포넌트 명명

- PascalCase 사용: `MyComponent.tsx`
- 파일명과 컴포넌트명 일치

### 함수 명명

- camelCase 사용: `getUserData`
- 동사로 시작: `get`, `create`, `update`, `delete`

### 상수 명명

- UPPER_SNAKE_CASE 사용: `MAX_LENGTH`

### 주석

```typescript
/**
 * 사용자 정보를 조회합니다.
 * @param uid 사용자 UID
 * @returns 사용자 정보 또는 null
 */
export async function getUserData(uid: string): Promise<UserData | null> {
  // ...
}
```

---

## 🧪 테스트

### 수동 테스트 체크리스트

#### 인증
- [ ] 회원가입 성공
- [ ] 이메일 중복 확인
- [ ] 로그인 성공
- [ ] 잘못된 비밀번호 에러
- [ ] 로그아웃 성공

#### 학생 기능
- [ ] AI-900 체크 동작
- [ ] 작품 제출 성공
- [ ] 주차 중복 제출 방지
- [ ] 작품 수정 성공
- [ ] 작품 삭제 성공
- [ ] 인프런 기록 작성 성공

#### 관리자 기능
- [ ] 학생 목록 조회
- [ ] 학생 상세 정보 조회
- [ ] 통계 정확성

---

## 🔐 보안 체크리스트

- [ ] `.env.local` 파일이 `.gitignore`에 포함됨
- [ ] Firestore Security Rules 배포됨
- [ ] API 키가 코드에 하드코딩되지 않음
- [ ] 관리자 이메일이 환경변수로 관리됨
- [ ] 사용자는 본인 데이터만 접근 가능

---

## 📦 빌드 및 배포

### 로컬 빌드 테스트

```bash
npm run build
npm run start
```

### Vercel 배포

GitHub에 푸시하면 자동으로 배포됩니다.

```bash
git add .
git commit -m "변경 내용"
git push
```

---

## 🆘 자주 묻는 질문 (FAQ)

### Q1: Firebase 에러 발생 시?

**A**: `.env.local` 파일의 환경변수를 확인하세요. 특히 `NEXT_PUBLIC_` 접두사가 필요합니다.

### Q2: 관리자로 로그인되지 않음?

**A**: `NEXT_PUBLIC_ADMIN_EMAILS` 환경변수에 이메일이 정확히 입력되어 있는지 확인하세요.

### Q3: 페이지가 404 에러?

**A**: Next.js App Router 구조를 확인하세요. `app/` 폴더 안에 `page.tsx` 파일이 있어야 합니다.

### Q4: 빌드 에러 발생?

**A**: TypeScript 타입 에러를 확인하세요. `npm run build`로 로컬에서 테스트해보세요.

### Q5: Firestore 데이터가 저장되지 않음?

**A**: Firestore Security Rules를 확인하세요. Firebase Console에서 규칙을 확인할 수 있습니다.

---

## 📖 추가 학습 자료

- [Next.js 공식 문서](https://nextjs.org/docs)
- [React 공식 문서](https://react.dev/)
- [TypeScript 핸드북](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [Firebase 문서](https://firebase.google.com/docs)

---

## 💡 개선 아이디어

프로젝트를 확장하고 싶다면:

1. **알림 기능**: 주차별 작품 제출 리마인더
2. **통계 대시보드**: 관리자용 차트 및 그래프
3. **엑셀 내보내기**: 학생 데이터를 CSV/엑셀로 다운로드
4. **프로필 편집**: 학생이 이름, 프로필 사진 변경
5. **다크 모드**: 테마 전환 기능
6. **모바일 앱**: React Native로 모바일 버전
7. **소셜 로그인**: 구글, 카카오 로그인 추가
8. **실시간 알림**: Firebase Cloud Messaging

---

행복한 코딩 되세요! 🚀
