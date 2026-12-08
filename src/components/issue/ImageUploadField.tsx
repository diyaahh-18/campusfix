import React from 'react';
import { FileImage, Upload, X } from 'lucide-react';

export interface UploadedAttachment {
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

interface ImageUploadFieldProps {
  attachment?: UploadedAttachment;
  error?: string;
  onChange: (attachment: UploadedAttachment | undefined) => void;
  onError: (message: string | undefined) => void;
}

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  attachment,
  error,
  onChange,
  onError,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      onError('Unsupported format. Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onError('File exceeds 2 MB limit. Please select a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      onError('Could not read that image file. Please try another photo.');
    };
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          fileUrl: reader.result,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        });
        onError(undefined);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label
        htmlFor="issue-photo-upload"
        className="block text-xs font-extrabold uppercase text-[#111111]"
      >
        Optional Photo Evidence (JPG, PNG, WEBP · Max 2 MB)
      </label>
      {!attachment ? (
        <label
          htmlFor="issue-photo-upload"
          className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#111111] bg-[#FDFBF7] px-4 py-5 text-center focus-within:ring-2 focus-within:ring-[#111111] hover:bg-[#FFDE59]/20"
        >
          <Upload className="h-6 w-6 text-[#111111]" aria-hidden="true" />
          <span className="mt-2 text-xs font-extrabold uppercase text-[#111111]">
            Click to attach an image
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-[#444444]">
            Helps maintenance staff diagnose faster
          </span>
          <input
            id="issue-photo-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="mt-2 flex items-center justify-between rounded-xl border-2 border-[#111111] bg-[#FDFBF7] p-3">
          <div className="flex items-center gap-3">
            <img
              src={attachment.fileUrl}
              alt={`Uploaded preview: ${attachment.fileName}`}
              className="h-14 w-14 rounded-lg border-2 border-[#111111] object-cover"
            />
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                {attachment.fileName}
              </p>
              <p className="text-[11px] font-medium text-[#444444]">
                {(attachment.fileSize / 1024).toFixed(0)} KB
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="brutal-btn bg-white p-1.5 text-[#111111]"
            aria-label="Remove attached image"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs font-bold text-[#FF5757]">
          {error}
        </p>
      )}
    </div>
  );
};
