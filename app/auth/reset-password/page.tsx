'use client';

import { useState } from 'react';
import Link from 'next/link';
import { resetPassword } from '@/lib/firebase/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 이메일 유효성 검사
      if (!email || !email.includes('@')) {
        throw new Error('유효한 이메일을 입력해주세요.');
      }

      await resetPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || '비밀번호 재설정 이메일 전송에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="text-center mb-4">
            <span className="text-5xl">🔑</span>
          </div>
          <CardTitle className="text-center text-2xl">비밀번호 재설정</CardTitle>
          <p className="text-center text-gray-600 text-sm mt-2">
            가입하신 이메일을 입력하시면<br />
            비밀번호 재설정 링크를 보내드립니다
          </p>
        </CardHeader>

        <CardContent>
          {success ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">✅</span>
                  <div>
                    <h3 className="font-semibold text-green-900 mb-1">
                      이메일이 전송되었습니다!
                    </h3>
                    <p className="text-sm text-green-700">
                      <strong>{email}</strong>로<br />
                      비밀번호 재설정 링크를 보냈습니다.
                    </p>
                    <p className="text-sm text-green-700 mt-2">
                      이메일을 확인하고 링크를 클릭하여<br />
                      새 비밀번호를 설정해주세요.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Link href="/auth/login" className="block">
                  <Button variant="primary" className="w-full">
                    로그인 페이지로 돌아가기
                  </Button>
                </Link>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setEmail('');
                  }}
                  className="w-full text-sm text-primary hover:underline"
                >
                  다른 이메일로 재전송
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                <p className="text-xs text-blue-800">
                  💡 <strong>이메일이 오지 않나요?</strong><br />
                  • 스팸 메일함을 확인해주세요<br />
                  • 이메일 주소를 정확히 입력했는지 확인해주세요<br />
                  • 몇 분 정도 기다려주세요
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이메일 주소
                </label>
                <Input
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                />
              </div>

              <Button type="submit" loading={loading} className="w-full">
                재설정 링크 보내기
              </Button>

              <div className="text-center">
                <Link
                  href="/auth/login"
                  className="text-sm text-primary hover:underline"
                >
                  로그인으로 돌아가기
                </Link>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
