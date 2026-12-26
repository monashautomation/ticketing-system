'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Loader2, Paperclip, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { buttonGhost, cardTight, errorText, mutedText } from '@/lib/styles';
import { imagesFromClipboard } from '@/lib/pastedFiles';
import { sendWrite } from '@/lib/sendWrite';
import { uploadAttachment } from '@/lib/uploadAttachment';

interface Attachment {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedById: string;
  uploadedBy: { name: string };
}

interface TicketAttachmentsProps {
  ticketId: string;
  attachments: Attachment[];
  currentUserId: string;
  isAdmin: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function TicketAttachments({
  ticketId,
  attachments,
  currentUserId,
  isAdmin,
}: TicketAttachmentsProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(...files: File[]) {
    setIsUploading(true);
    setError(null);
    let uploaded = 0;
    try {
      for (const file of files) {
        await uploadAttachment(ticketId, file);
        uploaded += 1;
      }
      toast.success(uploaded === 1 ? 'File uploaded' : `${uploaded} files uploaded`);
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Upload failed';
      setError(uploaded > 0 ? `${uploaded} of ${files.length} files uploaded. ${reason}` : reason);
    } finally {
      if (uploaded > 0) router.refresh();
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // A screenshot pasted anywhere on the ticket page is attached to the ticket. Text pastes
  // (into the reply box, say) are left alone.
  const uploadRef = useRef(handleUpload);
  uploadRef.current = handleUpload;
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const images = imagesFromClipboard(event.clipboardData);
      if (images.length > 0) void uploadRef.current(...images);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function handleDelete(attachmentId: string) {
    setDeletingId(attachmentId);
    setError(null);
    const result = await sendWrite(
      `/api/attachments/${attachmentId}`,
      'DELETE',
      undefined,
      'Failed to delete attachment',
    );
    setDeletingId(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success('Attachment deleted');
    router.refresh();
  }

  return (
    <div className={`${cardTight} mb-6`}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-medium text-text">
          <Paperclip className="h-4 w-4 text-text-tertiary" />
          Attachments
        </h2>
        <label
          className={`${buttonGhost} cursor-pointer gap-1.5 border border-border transition-all hover:-translate-y-0.5`}
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          {isUploading ? 'Uploading…' : 'Upload file'}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            disabled={isUploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleUpload(file);
            }}
          />
        </label>
      </div>

      <p className={`mb-2 ${mutedText}`}>Paste a screenshot (Ctrl+V or ⌘V) to attach it.</p>
      {error && <p className={`mb-2 ${errorText}`}>{error}</p>}

      <ul className="divide-y divide-border">
        {attachments.map((attachment, index) => {
          const isDeleting = deletingId === attachment.id;
          const isImage = attachment.mimeType.startsWith('image/');
          return (
            <li
              key={attachment.id}
              className="animate-fade-in-up flex items-center justify-between py-2 text-sm"
              style={{ animationDelay: `${Math.min(index, 8) * 25}ms` }}
            >
              <a
                href={`/api/attachments/${attachment.id}`}
                target={isImage ? '_blank' : undefined}
                rel={isImage ? 'noopener noreferrer' : undefined}
                className="flex min-w-0 items-center gap-2 text-text transition-colors hover:text-link"
              >
                {isImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/attachments/${attachment.id}`}
                    alt={attachment.fileName}
                    width={40}
                    height={40}
                    loading="lazy"
                    className="h-10 w-10 shrink-0 rounded-sm border border-border object-cover"
                  />
                )}
                <span className="truncate">{attachment.fileName}</span>
              </a>
              <div className="flex items-center gap-3 text-text-secondary">
                <span>{formatBytes(attachment.sizeBytes)}</span>
                <span>{attachment.uploadedBy.name}</span>
                {(isAdmin || attachment.uploadedById === currentUserId) && (
                  <button
                    onClick={() => handleDelete(attachment.id)}
                    disabled={isDeleting}
                    aria-label={`Delete ${attachment.fileName}`}
                    className="inline-flex items-center gap-1 text-danger transition-colors hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {isDeleting ? 'Deleting…' : 'Delete'}
                  </button>
                )}
              </div>
            </li>
          );
        })}
        {attachments.length === 0 && <p className={`py-2 ${mutedText}`}>No attachments.</p>}
      </ul>
    </div>
  );
}
