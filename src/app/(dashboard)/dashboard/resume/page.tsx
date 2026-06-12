'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, FileText } from 'lucide-react';
import { ResumeEditor } from '@/components/shared/resume-editor';
import { ResumePreview } from '@/components/shared/resume-preview';
import { ResumeUploader } from '@/components/shared/resume-uploader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { ParsedResumeData, ResumeStatus } from '@/types/entities';

interface ResumeData {
  resumeId: string;
  fileName: string;
  status: ResumeStatus;
  isActive?: boolean;
  parsedData?: ParsedResumeData;
  errorMessage?: string;
}

export default function ResumePage() {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  const loadResume = useCallback(async () => {
    try {
      const listResponse = await fetch('/api/resume');
      const listResult = await listResponse.json();

      if (!listResult.success) return;

      const active = (listResult.data as ResumeData[]).find((r) => r.isActive !== false);
      if (!active) {
        setResume(null);
        return;
      }

      const detailResponse = await fetch(`/api/resume/${active.resumeId}`);
      const detailResult = await detailResponse.json();

      if (detailResult.success) {
        setResume(detailResult.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadResume();
  }, [loadResume]);

  useEffect(() => {
    if (!resume || resume.status === 'PARSED' || resume.status === 'ERROR') {
      setPolling(false);
      return;
    }

    setPolling(true);
    const interval = setInterval(async () => {
      const response = await fetch(`/api/resume/${resume.resumeId}`);
      const result = await response.json();
      if (result.success) {
        setResume(result.data);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [resume]);

  function handleUploadComplete(resumeId: string) {
    setResume({
      resumeId,
      fileName: '',
      status: 'PROCESSING',
    });
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meu Currículo</h1>
          <p className="text-muted-foreground">
            Faça upload do seu PDF para análise personalizada
          </p>
        </div>
        {resume?.status === 'PARSED' && (
          <Button variant="outline" onClick={() => setShowEditor((v) => !v)}>
            {showEditor ? 'Ver preview' : 'Editar dados'}
          </Button>
        )}
      </div>

      {!resume && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Nenhum currículo enviado
            </CardTitle>
            <CardDescription>
              Envie seu currículo em PDF para começar a preparação
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResumeUploader onUploadComplete={handleUploadComplete} />
          </CardContent>
        </Card>
      )}

      {resume?.status === 'PROCESSING' || resume?.status === 'UPLOADING' || polling ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="font-medium">Processando currículo...</p>
            <p className="text-sm text-muted-foreground">
              Extraindo texto e analisando com IA
            </p>
          </CardContent>
        </Card>
      ) : null}

      {resume?.status === 'ERROR' && (
        <Card className="border-destructive/50">
          <CardContent className="flex items-start gap-3 py-6">
            <AlertCircle className="mt-0.5 h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Erro ao processar currículo</p>
              <p className="text-sm text-muted-foreground">{resume.errorMessage}</p>
              <div className="mt-4">
                <ResumeUploader onUploadComplete={handleUploadComplete} />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {resume?.status === 'PARSED' && resume.parsedData && (
        <>
          {showEditor ? (
            <Card>
              <CardHeader>
                <CardTitle>Editar currículo parseado</CardTitle>
              </CardHeader>
              <CardContent>
                <ResumeEditor
                  resumeId={resume.resumeId}
                  parsedData={resume.parsedData}
                  onSaved={(data) => {
                    setResume({ ...resume, parsedData: data });
                    setShowEditor(false);
                  }}
                />
              </CardContent>
            </Card>
          ) : (
            <ResumePreview parsedData={resume.parsedData} />
          )}

          <Card>
            <CardHeader>
              <CardTitle>Reenviar currículo</CardTitle>
              <CardDescription>
                Enviar um novo PDF substituirá o currículo atual
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResumeUploader onUploadComplete={handleUploadComplete} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
