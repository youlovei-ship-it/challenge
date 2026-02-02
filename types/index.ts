/**
 * 사용자 역할
 */
export type UserRole = 'student' | 'admin';

/**
 * 사용자 정보
 */
export interface User {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

/**
 * 강좌 정보
 */
export interface Lecture {
  id: string;
  title: string;
  order: number;
}

/**
 * AI-900 진행 상황
 */
export interface AI900Progress {
  id: string;
  title: string;
  studyDate: Date;
  completed: boolean;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 작품
 */
export interface Project {
  id: string;
  weekNumber: number;
  title: string;
  description: string;
  vercelUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 인프런 학습 기록
 */
export interface InflearnLog {
  id: string;
  courseTitle: string;
  content: string;
  studyDate: Date; // 수강 날짜
  createdAt: Date;
  updatedAt: Date;
}

/**
 * CodeUp 파이썬 100제 제출
 */
export interface CodeUpSubmission {
  id: string;
  problemNumber: number; // 1-100
  title: string;
  code: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 학생 통계 (관리자용)
 */
export interface StudentStats {
  user: User;
  ai900Completed: number;
  ai900Total: number;
  projectsCount: number;
  inflearnLogsCount: number;
  codeupCount: number;
}
