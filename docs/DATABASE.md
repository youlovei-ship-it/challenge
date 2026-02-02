# 데이터베이스 스키마 (Firestore Database Schema)

## 개요

이 프로젝트는 **Firebase Firestore**를 사용합니다.
- NoSQL 문서 기반 데이터베이스
- 실시간 동기화 지원
- 강력한 보안 규칙

---

## 컬렉션 구조

```
firestore/
├── users/ (collection)
│   └── {uid}/ (document)
│       ├── ai900Progress/ (subcollection)
│       │   └── {lectureId}/ (document)
│       ├── projects/ (subcollection)
│       │   └── {projectId}/ (document)
│       └── inflearnLogs/ (subcollection)
│           └── {logId}/ (document)
```

---

## 1. users (컬렉션)

사용자 기본 정보를 저장하는 최상위 컬렉션입니다.

### Document ID
- Firebase Auth의 `uid` 사용

### 필드

| 필드명 | 타입 | 필수 | 설명 |
|--------|------|------|------|
| uid | string | ✅ | Firebase Auth UID |
| email | string | ✅ | 사용자 이메일 |
| name | string | ✅ | 사용자 이름 (2-20자) |
| role | string | ✅ | "student" 또는 "admin" |
| createdAt | timestamp | ✅ | 계정 생성 시간 |

### 예시 문서

```json
{
  "uid": "abc123xyz",
  "email": "[email protected]",
  "name": "홍길동",
  "role": "student",
  "createdAt": "2024-01-05T10:00:00.000Z"
}
```

### 인덱스
- `email` (쿼리 최적화)
- `role` (관리자 페이지에서 학생 목록 조회 시)

---

## 2. ai900Progress (서브컬렉션)

각 학생의 AI-900 강좌 진행 상황을 저장합니다.

### 경로
`users/{uid}/ai900Progress/{lectureId}`

### Document ID
- `lectureId`: 강좌 고유 ID (예: "lecture-1", "lecture-2")

### 필드

| 필드명 | 타입 | 필수 | 설명 |
|--------|------|------|------|
| lectureId | string | ✅ | 강좌 ID |
| title | string | ✅ | 강좌 제목 |
| order | number | ✅ | 강좌 순서 (1~31) |
| completed | boolean | ✅ | 완료 여부 |
| completedAt | timestamp \| null | ❌ | 완료 시간 (완료 시에만 저장) |

### 예시 문서

**완료한 강좌**
```json
{
  "lectureId": "lecture-1",
  "title": "AI 개요 및 소개",
  "order": 1,
  "completed": true,
  "completedAt": "2024-01-10T10:30:00.000Z"
}
```

**미완료 강좌**
```json
{
  "lectureId": "lecture-3",
  "title": "Machine Learning 기초",
  "order": 3,
  "completed": false,
  "completedAt": null
}
```

### 쿼리 예시

```typescript
// 완료한 강좌 개수 조회
const completedCount = await getDocs(
  query(
    collection(db, `users/${uid}/ai900Progress`),
    where('completed', '==', true)
  )
);

// 특정 강좌 상태 조회
const lectureDoc = await getDoc(
  doc(db, `users/${uid}/ai900Progress/lecture-1`)
);
```

### 인덱스
- `completed` (완료 여부로 필터링)
- `order` (순서대로 정렬)
- Composite: `completed ASC, order ASC` (완료 여부 + 순서)

---

## 3. projects (서브컬렉션)

각 학생이 제출한 주간 작품을 저장합니다.

### 경로
`users/{uid}/projects/{projectId}`

### Document ID
- 자동 생성 ID 사용 (Firestore auto-generated ID)

### 필드

| 필드명 | 타입 | 필수 | 설명 |
|--------|------|------|------|
| weekNumber | number | ✅ | 주차 번호 (1, 2, 3...) |
| title | string | ✅ | 작품 제목 (1-100자) |
| description | string | ✅ | 작품 설명 (10자 이상) |
| githubUrl | string \| null | ❌ | GitHub 링크 (선택) |
| createdAt | timestamp | ✅ | 작성 시간 |
| updatedAt | timestamp | ✅ | 수정 시간 |

### 예시 문서

```json
{
  "weekNumber": 2,
  "title": "React Todo App",
  "description": "React Hooks를 활용한 간단한 Todo 앱을 만들었습니다. useState와 useEffect를 연습했습니다.",
  "githubUrl": "https://github.com/user/react-todo",
  "createdAt": "2024-01-14T15:30:00.000Z",
  "updatedAt": "2024-01-14T15:30:00.000Z"
}
```

### 제약 조건
- **주차당 1개만 제출 가능**: 동일한 `weekNumber`를 가진 문서가 이미 존재하면 제출 불가
- 제출 전에 해당 주차에 작품이 있는지 확인 필요

### 쿼리 예시

```typescript
// 특정 주차 작품 확인 (중복 제출 방지)
const weekQuery = await getDocs(
  query(
    collection(db, `users/${uid}/projects`),
    where('weekNumber', '==', weekNumber)
  )
);

if (!weekQuery.empty) {
  throw new Error('이미 해당 주차에 작품을 제출했습니다.');
}

// 최신 작품 5개 조회
const recentProjects = await getDocs(
  query(
    collection(db, `users/${uid}/projects`),
    orderBy('createdAt', 'desc'),
    limit(5)
  )
);
```

### 인덱스
- `weekNumber` (주차별 필터링)
- `createdAt DESC` (최신 순 정렬)
- Composite: `weekNumber ASC, createdAt DESC` (주차별 최신 순)

---

## 4. inflearnLogs (서브컬렉션)

각 학생의 인프런 수강 기록을 저장합니다.

### 경로
`users/{uid}/inflearnLogs/{logId}`

### Document ID
- 자동 생성 ID 사용

### 필드

| 필드명 | 타입 | 필수 | 설명 |
|--------|------|------|------|
| courseTitle | string | ✅ | 강의명 (1-100자) |
| content | string | ✅ | 학습 내용/느낀점 (10자 이상) |
| createdAt | timestamp | ✅ | 작성 시간 |
| updatedAt | timestamp | ✅ | 수정 시간 |

### 예시 문서

```json
{
  "courseTitle": "React 완벽 가이드",
  "content": "Hooks에 대해 심도있게 배웠습니다. useCallback과 useMemo의 차이를 확실하게 이해했고, 커스텀 Hook을 만드는 방법도 익혔습니다.",
  "createdAt": "2024-01-15T20:00:00.000Z",
  "updatedAt": "2024-01-15T20:00:00.000Z"
}
```

### 쿼리 예시

```typescript
// 최근 7일간 작성한 기록 조회
const sevenDaysAgo = new Date();
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

const recentLogs = await getDocs(
  query(
    collection(db, `users/${uid}/inflearnLogs`),
    where('createdAt', '>=', Timestamp.fromDate(sevenDaysAgo)),
    orderBy('createdAt', 'desc')
  )
);

// 전체 기록 개수 조회
const allLogs = await getDocs(
  collection(db, `users/${uid}/inflearnLogs`)
);
const totalCount = allLogs.size;
```

### 인덱스
- `createdAt DESC` (최신 순 정렬)

---

## 5. 관리자 전용 쿼리

관리자는 모든 학생의 데이터를 읽을 수 있습니다.

### 전체 학생 목록 조회

```typescript
// role이 "student"인 모든 사용자 조회
const students = await getDocs(
  query(
    collection(db, 'users'),
    where('role', '==', 'student'),
    orderBy('name', 'asc')
  )
);
```

### 특정 학생의 진행 상황 조회

```typescript
const studentId = 'abc123xyz';

// AI-900 진행률
const ai900Progress = await getDocs(
  collection(db, `users/${studentId}/ai900Progress`)
);

// 작품 목록
const projects = await getDocs(
  query(
    collection(db, `users/${studentId}/projects`),
    orderBy('weekNumber', 'desc')
  )
);

// 인프런 기록
const inflearnLogs = await getDocs(
  query(
    collection(db, `users/${studentId}/inflearnLogs`),
    orderBy('createdAt', 'desc')
  )
);
```

---

## 6. Firestore Security Rules

보안 규칙을 설정하여 데이터 접근을 제어합니다.

### firestore.rules

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // 헬퍼 함수: 사용자 인증 여부
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // 헬퍼 함수: 해당 문서의 소유자인지 확인
    function isOwner(uid) {
      return isAuthenticated() && request.auth.uid == uid;
    }
    
    // 헬퍼 함수: 관리자인지 확인 (환경변수나 별도 컬렉션에서 확인)
    // 실제로는 클라이언트에서 관리자 이메일 목록과 비교하여 처리
    // Firestore Rules에서는 간단히 처리
    function isAdmin() {
      return isAuthenticated() && 
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // users 컬렉션
    match /users/{uid} {
      // 읽기: 본인 또는 관리자
      allow read: if isOwner(uid) || isAdmin();
      
      // 생성: 본인만 (회원가입 시)
      allow create: if isOwner(uid) && 
                       request.resource.data.uid == uid &&
                       request.resource.data.role == 'student'; // 기본은 student
      
      // 수정: 본인만 (이름 변경 등)
      allow update: if isOwner(uid);
      
      // 삭제: 불가 (보안상 직접 삭제 방지)
      allow delete: if false;
      
      // ai900Progress 서브컬렉션
      match /ai900Progress/{lectureId} {
        // 읽기: 본인 또는 관리자
        allow read: if isOwner(uid) || isAdmin();
        
        // 생성/수정: 본인만
        allow create, update: if isOwner(uid);
        
        // 삭제: 본인만
        allow delete: if isOwner(uid);
      }
      
      // projects 서브컬렉션
      match /projects/{projectId} {
        // 읽기: 본인 또는 관리자
        allow read: if isOwner(uid) || isAdmin();
        
        // 생성: 본인만
        allow create: if isOwner(uid) &&
                         request.resource.data.weekNumber is number &&
                         request.resource.data.weekNumber >= 1 &&
                         request.resource.data.title is string &&
                         request.resource.data.title.size() >= 1 &&
                         request.resource.data.title.size() <= 100 &&
                         request.resource.data.description is string &&
                         request.resource.data.description.size() >= 10;
        
        // 수정: 본인만
        allow update: if isOwner(uid);
        
        // 삭제: 본인만
        allow delete: if isOwner(uid);
      }
      
      // inflearnLogs 서브컬렉션
      match /inflearnLogs/{logId} {
        // 읽기: 본인 또는 관리자
        allow read: if isOwner(uid) || isAdmin();
        
        // 생성: 본인만
        allow create: if isOwner(uid) &&
                         request.resource.data.courseTitle is string &&
                         request.resource.data.courseTitle.size() >= 1 &&
                         request.resource.data.courseTitle.size() <= 100 &&
                         request.resource.data.content is string &&
                         request.resource.data.content.size() >= 10;
        
        // 수정: 본인만
        allow update: if isOwner(uid);
        
        // 삭제: 본인만
        allow delete: if isOwner(uid);
      }
    }
  }
}
```

### 보안 규칙 설명

1. **users 컬렉션**
   - 학생은 본인 정보만 읽기/수정 가능
   - 관리자는 모든 학생 정보 읽기 가능
   - 회원가입 시 role은 "student"로 고정

2. **서브컬렉션 (ai900Progress, projects, inflearnLogs)**
   - 학생은 본인 데이터만 CRUD 가능
   - 관리자는 모든 학생 데이터 읽기 가능 (쓰기 불가)

3. **유효성 검사**
   - projects: 제목 1-100자, 설명 10자 이상, 주차 번호 1 이상
   - inflearnLogs: 강의명 1-100자, 내용 10자 이상

---

## 7. 초기 데이터 설정

### AI-900 강좌 목록

클라이언트 코드에서 상수로 관리합니다.

**파일 위치**: `src/data/ai900Lectures.ts`

```typescript
export interface Lecture {
  id: string;
  title: string;
  order: number;
}

export const ai900Lectures: Lecture[] = [
  { id: 'lecture-1', title: 'AI 개요 및 소개', order: 1 },
  { id: 'lecture-2', title: 'Azure AI 서비스 개요', order: 2 },
  { id: 'lecture-3', title: 'Machine Learning 기초', order: 3 },
  { id: 'lecture-4', title: 'Azure Machine Learning 소개', order: 4 },
  { id: 'lecture-5', title: '지도 학습 (Supervised Learning)', order: 5 },
  { id: 'lecture-6', title: '비지도 학습 (Unsupervised Learning)', order: 6 },
  { id: 'lecture-7', title: '회귀 분석 (Regression)', order: 7 },
  { id: 'lecture-8', title: '분류 (Classification)', order: 8 },
  { id: 'lecture-9', title: '클러스터링 (Clustering)', order: 9 },
  { id: 'lecture-10', title: '모델 평가 및 최적화', order: 10 },
  { id: 'lecture-11', title: '컴퓨터 비전 (Computer Vision) 개요', order: 11 },
  { id: 'lecture-12', title: 'Azure Computer Vision 서비스', order: 12 },
  { id: 'lecture-13', title: '이미지 분류 (Image Classification)', order: 13 },
  { id: 'lecture-14', title: '객체 감지 (Object Detection)', order: 14 },
  { id: 'lecture-15', title: '얼굴 인식 (Face Recognition)', order: 15 },
  { id: 'lecture-16', title: 'OCR (Optical Character Recognition)', order: 16 },
  { id: 'lecture-17', title: '자연어 처리 (NLP) 개요', order: 17 },
  { id: 'lecture-18', title: 'Azure Language 서비스', order: 18 },
  { id: 'lecture-19', title: '텍스트 분석 (Text Analytics)', order: 19 },
  { id: 'lecture-20', title: '감정 분석 (Sentiment Analysis)', order: 20 },
  { id: 'lecture-21', title: '언어 이해 (Language Understanding)', order: 21 },
  { id: 'lecture-22', title: 'QnA Maker', order: 22 },
  { id: 'lecture-23', title: 'Translator 서비스', order: 23 },
  { id: 'lecture-24', title: '대화형 AI (Conversational AI)', order: 24 },
  { id: 'lecture-25', title: 'Azure Bot Service', order: 25 },
  { id: 'lecture-26', title: '책임 있는 AI (Responsible AI)', order: 26 },
  { id: 'lecture-27', title: 'AI 윤리 및 원칙', order: 27 },
  { id: 'lecture-28', title: 'AI 보안 및 개인정보 보호', order: 28 },
  { id: 'lecture-29', title: 'Azure AI 서비스 배포', order: 29 },
  { id: 'lecture-30', title: 'AI 모니터링 및 관리', order: 30 },
  { id: 'lecture-31', title: 'AI-900 시험 준비 및 팁', order: 31 },
];
```

### 학생이 처음 로그인할 때

학생이 처음 로그인하면 31개의 강좌를 자동으로 `ai900Progress` 서브컬렉션에 추가합니다 (completed: false).

```typescript
// 초기 데이터 생성 함수
async function initializeAI900Progress(uid: string) {
  const progressRef = collection(db, `users/${uid}/ai900Progress`);
  
  // 이미 데이터가 있는지 확인
  const snapshot = await getDocs(progressRef);
  if (!snapshot.empty) {
    return; // 이미 초기화됨
  }
  
  // 31개 강좌를 모두 추가
  const batch = writeBatch(db);
  ai900Lectures.forEach((lecture) => {
    const docRef = doc(progressRef, lecture.id);
    batch.set(docRef, {
      lectureId: lecture.id,
      title: lecture.title,
      order: lecture.order,
      completed: false,
      completedAt: null,
    });
  });
  
  await batch.commit();
}
```

---

## 8. 데이터 마이그레이션 및 백업

### 백업 전략
- Firebase Console에서 수동 백업
- 또는 Firebase Admin SDK를 사용한 정기 백업 스크립트

### 마이그레이션
- 스키마 변경 시 마이그레이션 스크립트 작성
- 예: 필드 추가, 데이터 형식 변경 등

---

## 9. 성능 최적화

### 복합 인덱스 (Composite Index)

Firebase Console에서 자동으로 인덱스를 생성하도록 안내합니다.

**필요한 인덱스:**

1. **projects**
   - Collection: `users/{uid}/projects`
   - Fields: `weekNumber ASC`, `createdAt DESC`

2. **ai900Progress**
   - Collection: `users/{uid}/ai900Progress`
   - Fields: `completed ASC`, `order ASC`

3. **inflearnLogs**
   - Collection: `users/{uid}/inflearnLogs`
   - Fields: `createdAt DESC`

### 쿼리 최적화

- `limit()`를 사용하여 필요한 만큼만 조회
- 페이지네이션 구현 (추후 학생 수 증가 시)
- 클라이언트 캐싱 활용

---

## 10. 데이터 삭제 정책

### 사용자 계정 삭제 (추후 구현)

사용자가 계정을 삭제하면:
1. Firebase Auth에서 계정 삭제
2. Firestore에서 사용자 문서 및 모든 서브컬렉션 삭제
3. Cloud Functions를 사용한 자동 삭제 (권장)

```typescript
// Cloud Function 예시
export const deleteUserData = functions.auth.user().onDelete(async (user) => {
  const uid = user.uid;
  const db = admin.firestore();
  
  // 서브컬렉션 삭제
  const collections = ['ai900Progress', 'projects', 'inflearnLogs'];
  for (const collectionName of collections) {
    const snapshot = await db.collection(`users/${uid}/${collectionName}`).get();
    snapshot.forEach((doc) => doc.ref.delete());
  }
  
  // 사용자 문서 삭제
  await db.doc(`users/${uid}`).delete();
});
```

---

이 데이터베이스 스키마는 개발 과정에서 필요에 따라 업데이트될 수 있습니다.
