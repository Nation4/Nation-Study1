export interface GeneratePayload {
  mode: 'summary' | 'flashcards' | 'mindmap' | 'slides' | 'infographic' | 'chat';
  rawText?: string;
  imageDataUrl?: string;
  customApiKey?: string;
  question?: string;
  chatHistory?: { role: 'user' | 'ai'; text: string }[];
}

export async function callStudyAI(payload: GeneratePayload): Promise<string> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as { result?: string; error?: string };

  if (!response.ok || !data.result) {
    throw new Error(
      data.error || 'Gagal memproses materi. Pastikan API Key sudah aktif.'
    );
  }

  return data.result;
}
