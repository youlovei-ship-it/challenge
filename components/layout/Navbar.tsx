'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/lib/firebase/auth';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut();
      router.push('/auth/login');
    } catch (error) {
      console.error('로그아웃 에러:', error);
      alert('로그아웃에 실패했습니다.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return null;
  }

  const isStudent = user.role === 'student';
  const isAdmin = user.role === 'admin';

  const studentLinks = [
    { href: '/dashboard', label: '대시보드', icon: '🏠' },
    { href: '/ai900', label: 'AI-900', icon: '📚' },
    { href: '/projects', label: '작품', icon: '🎨' },
    { href: '/inflearn', label: '인프런', icon: '📝' },
    { href: '/codeup', label: 'CodeUp', icon: '🐍' },
  ];

  const adminLinks = [
    { href: '/admin', label: '학생 관리', icon: '👥' },
    { href: '/admin/lectures', label: '강좌 관리', icon: '📚' },
  ];

  const links = isStudent ? studentLinks : adminLinks;

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <Link href={isStudent ? '/dashboard' : '/admin'} className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-xl font-bold text-primary hidden lg:inline">전북인공지능고등학교 방학중 학습 챌린지</span>
            <span className="text-xl font-bold text-primary lg:hidden">방학 챌린지</span>
            {isAdmin && <span className="text-sm text-gray-500">[관리자]</span>}
          </Link>

          {/* 데스크톱 메뉴 */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1 text-gray-700 hover:text-primary transition-colors ${
                  pathname === link.href ? 'text-primary font-semibold' : ''
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-300">
              <span className="text-gray-700">{user.name}님</span>
              <Button
                size="sm"
                variant="outline"
                onClick={handleLogout}
                loading={isLoggingOut}
              >
                로그아웃
              </Button>
            </div>
          </div>

          {/* 모바일 햄버거 버튼 */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200">
          <div className="px-4 py-4 space-y-3">
            <div className="pb-3 border-b border-gray-200">
              <p className="text-gray-700 font-medium">{user.name}님</p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 py-2 text-gray-700 hover:text-primary ${
                  pathname === link.href ? 'text-primary font-semibold' : ''
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
            <Button
              variant="outline"
              className="w-full"
              onClick={handleLogout}
              loading={isLoggingOut}
            >
              로그아웃
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
