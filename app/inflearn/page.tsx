'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { getInflearnLogs } from '@/lib/firebase/firestore';
import { InflearnLog } from '@/types';
import { formatDateShort } from '@/lib/utils';

export default function InflearnPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<InflearnLog[]>([]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login');
      } else if (user.role !== 'student') {
        router.push('/admin');
      } else {
        loadLogs();
      }
    }
  }, [user, authLoading, router]);

  const loadLogs = async () => {
    if (!user) return;

    try {
      const data = await getInflearnLogs(user.uid);
      setLogs(data);
    } catch (error) {
      console.error('인프런 기록 로딩 에러:', error);
      alert('인프런 기록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <Loading />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <span>📝</span>
              인프런 수강 기록
            </h1>
            <p className="text-gray-600 mt-2">학습한 강의를 기록해보세요</p>
          </div>
          <Link href="/inflearn/new">
            <Button>+ 새 기록 작성</Button>
          </Link>
        </div>

        {logs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                아직 작성한 기록이 없습니다
              </h3>
              <p className="text-gray-600 mb-6">
                인프런에서 학습한 내용을 기록해보세요!
              </p>
              <Link href="/inflearn/new">
                <Button>기록 작성하기</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <Card key={log.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{log.courseTitle}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {log.content.length > 150
                      ? `${log.content.substring(0, 150)}...`
                      : log.content}
                  </p>
                  <p className="text-sm text-gray-500 mt-4">
                    📚 수강일: {formatDateShort(log.studyDate)} · 📅 작성일: {formatDateShort(log.createdAt)}
                  </p>
                </CardContent>
                <CardFooter>
                  <Link href={`/inflearn/${log.id}`}>
                    <Button variant="outline" size="sm">
                      상세보기
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
