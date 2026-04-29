// Simple in-memory progress tracker
interface ProgressData {
  uploadId: string;
  fileName: string;
  totalBytes: number;
  uploadedBytes: number;
  percentage: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
}

class ProgressTracker {
  private progressMap = new Map<string, ProgressData>();

  setProgress(uploadId: string, data: Partial<ProgressData>) {
    const existing = this.progressMap.get(uploadId) || {
      uploadId,
      fileName: '',
      totalBytes: 0,
      uploadedBytes: 0,
      percentage: 0,
      status: 'uploading' as const
    };

    this.progressMap.set(uploadId, { ...existing, ...data });
  }

  getProgress(uploadId: string): ProgressData | undefined {
    return this.progressMap.get(uploadId);
  }

  removeProgress(uploadId: string) {
    this.progressMap.delete(uploadId);
  }

  // Clean up old progress data (older than 1 hour)
  cleanup() {
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    for (const [uploadId, data] of this.progressMap.entries()) {
      // This is a simple cleanup - in production you'd want to track timestamps
      if (data.status === 'completed' || data.status === 'error') {
        this.progressMap.delete(uploadId);
      }
    }
  }
}

export const progressTracker = new ProgressTracker();
