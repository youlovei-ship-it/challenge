# 🚀 재배포 가이드

프로젝트 수정 후 Vercel에 자동 재배포하는 방법입니다.

---

## ✅ 방법 1: Git Push로 자동 배포 (권장)

### 1단계: 변경사항 확인
```bash
git status
```

### 2단계: 변경 파일 추가
```bash
# 모든 변경사항 추가
git add .

# 또는 특정 파일만 추가
git add app/layout.tsx
git add components/layout/Navbar.tsx
git add README.md
git add package.json
```

### 3단계: 커밋
```bash
git commit -m "프로젝트 이름 변경: 전북인공지능고등학교 방학중 학습 챌린지 플랫폼"
```

### 4단계: GitHub에 푸시
```bash
git push origin main
```

### 5단계: Vercel 자동 배포
- Git push 완료 후 **자동으로 Vercel이 배포 시작**
- Vercel 대시보드에서 진행 상황 확인 가능
- 약 2-3분 후 배포 완료 ✅

---

## 📊 방법 2: Vercel 대시보드에서 수동 재배포

### 언제 사용?
- Git push 없이 즉시 재배포하고 싶을 때
- 환경 변수만 변경했을 때

### 단계
1. **Vercel 대시보드 접속**
   - https://vercel.com

2. **프로젝트 선택**

3. **Deployments 탭**

4. **최신 배포 찾기**
   - 세 점 메뉴 (⋯) 클릭

5. **"Redeploy" 선택**
   - "Redeploy" 버튼 클릭

6. **배포 완료 대기** (2-3분)

---

## 🔍 배포 상태 확인

### Vercel 대시보드
1. **Building** - 빌드 진행 중
2. **Ready** - 배포 완료 ✅
3. **Error** - 에러 발생 ❌

### 배포 로그 확인
- Deployment 클릭
- "View Function Logs" 또는 "Building" 섹션
- 에러 메시지 확인

---

## ⚡ 빠른 재배포 명령어 (한 줄)

```bash
git add . && git commit -m "Update" && git push
```

---

## 🎯 현재 변경사항 (방금 수정)

### 수정된 파일
1. `app/layout.tsx` - 메타데이터 타이틀
2. `components/layout/Navbar.tsx` - 브랜드 이름
3. `app/auth/login/page.tsx` - 로그인 페이지 타이틀
4. `app/auth/signup/page.tsx` - 회원가입 페이지 타이틀
5. `app/page.tsx` - 메인 페이지 헤더
6. `README.md` - 프로젝트 소개
7. `package.json` - 프로젝트 이름

### 재배포 명령
```bash
cd c:\Users\youlo\Desktop\vide-codeing-project\student-challenge-platform
git add .
git commit -m "프로젝트 이름 변경: 전북인공지능고등학교 방학중 학습 챌린지 플랫폼"
git push origin main
```

---

## 📱 배포 완료 후 확인

### 확인 사항
- [ ] 메인 페이지 타이틀 변경 확인
- [ ] 네비게이션 바 이름 확인
- [ ] 로그인 페이지 타이틀 확인
- [ ] 브라우저 탭 타이틀 확인

### 배포 URL
```
https://your-project.vercel.app
```

---

## ❌ 문제 해결

### 빌드 실패
**증상:** Deployment 상태가 "Error"

**해결:**
1. Vercel 로그 확인
2. 로컬에서 빌드 테스트
   ```bash
   npm run build
   ```
3. 에러 수정 후 다시 push

### Git Push 실패
**증상:** `! [rejected] main -> main (fetch first)`

**해결:**
```bash
git pull origin main
git push origin main
```

### 변경사항이 반영 안 됨
**원인:** 브라우저 캐시

**해결:**
1. 하드 새로고침: `Ctrl + Shift + R` (Windows)
2. 또는 시크릿 모드로 접속

---

## 💡 팁

### 배포 전 로컬 테스트
```bash
# 개발 서버 실행
npm run dev

# 브라우저에서 확인
# http://localhost:3000
```

### 배포 알림 받기
- Vercel 계정 설정
- Notifications 활성화
- 배포 완료 시 이메일 수신

### 롤백 (이전 버전으로 복구)
1. Vercel Deployments 탭
2. 이전 배포 선택
3. "Promote to Production" 클릭

---

## 🎉 완료!

**다음 명령어 실행:**
```bash
cd c:\Users\youlo\Desktop\vide-codeing-project\student-challenge-platform
git add .
git commit -m "프로젝트 이름 변경: 전북인공지능고등학교 방학중 학습 챌린지 플랫폼"
git push origin main
```

**2-3분 후 배포 완료!** 🚀
