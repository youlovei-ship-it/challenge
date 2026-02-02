# 빠른 시작 가이드

이 프로젝트를 바로 실행하기 위한 간단한 가이드입니다.

## ✅ 현재 설정 상태

- ✅ Next.js 프로젝트 설정 완료
- ✅ Firebase 연동 완료
- ✅ 관리자 계정 설정 완료 (`youlovei@jbaihs.hs.kr`)
- ✅ 개발 서버 실행 중 (`http://localhost:3001`)

## 🔥 Firebase 보안 규칙 배포

**중요!** 관리자가 학생 프로젝트를 수정하려면 Firebase Console에서 보안 규칙을 업데이트해야 합니다.

### 방법 1: Firebase Console에서 직접 업데이트

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. 프로젝트 선택 (`student-challenge-72bdf`)
3. 왼쪽 메뉴 "Firestore Database" 클릭
4. 상단 "규칙" 탭 클릭
5. 프로젝트의 `firestore.rules` 파일 내용을 복사하여 붙여넣기
6. **"게시"** 버튼 클릭

### 방법 2: Firebase CLI 사용

```bash
# Firebase CLI 설치 (전역)
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 디렉토리에서 초기화
firebase init firestore

# 보안 규칙 배포
firebase deploy --only firestore:rules
```

## 👤 관리자 계정

**이메일**: `youlovei@jbaihs.hs.kr`  
**비밀번호**: `147214`

### 관리자 권한

- ✅ 모든 학생 정보 조회
- ✅ 학생별 상세 진행 상황 확인
- ✅ **학생 프로젝트 추가/수정/삭제** (새로 추가됨!)
- ✅ 전체 통계 확인

## 🎯 메인 페이지 변경사항

**변경 전**: 로그인 페이지로 리다이렉트  
**변경 후**: 전체 학생 진도율 대시보드 (공개)

### 메인 페이지 기능
- 전체 학생 수
- 평균 AI-900 진행률
- 전체 작품 제출 수
- 전체 인프런 기록 수
- 학생별 진행률 카드 (프로그레스 바 포함)

## 🚀 테스트 순서

### 1. 관리자 계정으로 회원가입

1. `http://localhost:3001/auth/signup` 접속
2. 이름 입력
3. 이메일: `youlovei@jbaihs.hs.kr`
4. 비밀번호: `147214`
5. "가입하기" 클릭
6. **자동으로 관리자 권한 부여됨!**

### 2. 테스트용 학생 계정 생성

여러 개의 학생 계정을 만들어서 테스트하세요:

- `student1@test.com` / `123456`
- `student2@test.com` / `123456`
- `student3@test.com` / `123456`

### 3. 학생으로 로그인하여 데이터 입력

- AI-900 강좌 체크
- 작품 제출
- 인프런 기록 작성

### 4. 관리자로 로그인하여 확인

1. 메인 페이지(`/`)에서 전체 통계 확인
2. `/admin`에서 학생 목록 확인
3. 학생 상세 페이지에서:
   - "작품 추가" 버튼으로 작품 추가
   - "수정" 버튼으로 작품 수정
   - "삭제" 버튼으로 작품 삭제

## 🎨 새로운 기능

### 관리자의 학생 프로젝트 관리

관리자는 학생 상세 페이지(`/admin/students/[id]`)에서:

1. **작품 추가**
   - "+ 작품 추가" 버튼 클릭
   - 주차 번호, 제목, 설명, GitHub 링크 입력

2. **작품 수정**
   - 각 작품 카드의 "수정" 버튼 클릭
   - 정보 수정 후 저장

3. **작품 삭제**
   - "삭제" 버튼 클릭
   - 확인 후 삭제

## 📝 참고사항

- 관리자는 환경변수(`NEXT_PUBLIC_ADMIN_EMAILS`)에 등록된 이메일로 자동 인식
- Firestore Security Rules가 업데이트되어야 관리자 수정 기능이 작동
- 메인 페이지는 로그인 없이도 접근 가능 (공개 대시보드)

## 🔧 문제 해결

### "권한이 없습니다" 에러

- Firestore Security Rules가 업데이트되지 않았을 수 있습니다
- Firebase Console에서 규칙을 수동으로 업데이트하세요

### 관리자 권한이 안 됨

- `.env.local` 파일의 `NEXT_PUBLIC_ADMIN_EMAILS`에 이메일이 정확히 입력되어 있는지 확인
- 서버를 재시작하세요 (Ctrl+C 후 `npm run dev`)

---

설정 완료! 🎉
