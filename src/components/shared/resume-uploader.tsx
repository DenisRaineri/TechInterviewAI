'use client';

import { useCallback, useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ResumeUploaderProps {
  onUploadComplete: (resumeId: string) => void;
  disabled?: boolean;
}

type UploadStep = 'idle' | 'uploading' | 'processing';

export function ResumeUploader({ onUploadComplete, disabled }: ResumeUploaderProps) {
  const [step, setStep] = useState<UploadStep>('idle');
  const [dragOver, setDragOver] = useState(false);

  const uploadFile = useCallback(
    async (file: File) => {
      if (file.type !== 'application/pdf') {
        toast.error('Apenas arquivos PDF são permitidos');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Arquivo excede o limite de 5MB');
        return;
      }

      setStep('uploading');

      try {
        const urlResponse = await fetch('/api/resume/upload-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            fileSizeBytes: file.size,
            mimeType: 'application/pdf',
          }),
        });

        const urlResult = await urlResponse.json();
        if (!urlResult.success) {
          throw new Error(urlResult.error?.message ?? 'Erro ao gerar URL de upload');
        }

        const { uploadUrl, s3Key, resumeId } = urlResult.data;

        const s3Response = await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/pdf' },
          body: file,
        });

        if (!s3Response.ok) {
          throw new Error('Falha ao enviar arquivo para o S3');
        }

        setStep('processing');

        const processResponse = await fetch('/api/resume', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resumeId, s3Key, fileName: file.name }),
        });

        const processResult = await processResponse.json();
        if (!processResult.success) {
          throw new Error(processResult.error?.message ?? 'Erro ao iniciar processamento');
        }

        toast.success('Currículo enviado! Processando...');
        onUploadComplete(resumeId);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Erro no upload');
        setStep('idle');
      }
    },
    [onUploadComplete],
  );

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const isBusy = step !== 'idle' || disabled;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-colors',
        dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25',
        isBusy && 'pointer-events-none opacity-60',
      )}
    >
      {step === 'idle' ? (
        <>
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Upload className="h-7 w-7 text-primary" />
          </div>
          <h3 className="mb-1 text-lg font-semibold">Upload de currículo</h3>
          <p className="mb-4 text-center text-sm text-muted-foreground">
            Arraste seu PDF aqui ou clique para selecionar
          </p>
          <p className="mb-4 text-xs text-muted-foreground">PDF • Máximo 5MB</p>
          <label>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
              disabled={isBusy}
            />
            <Button asChild>
              <span>Selecionar arquivo</span>
            </Button>
          </label>
        </>
      ) : (
        <>
          <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" />
          <h3 className="mb-1 text-lg font-semibold">
            {step === 'uploading' ? 'Enviando arquivo...' : 'Processando currículo...'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {step === 'uploading'
              ? 'Upload para armazenamento seguro'
              : 'Extraindo texto e analisando com IA'}
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <FileText className="h-4 w-4" />
            Isso pode levar até 30 segundos
          </div>
        </>
      )}
    </div>
  );
}
