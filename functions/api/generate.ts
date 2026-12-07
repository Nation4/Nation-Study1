interface AiBinding {
  run: (
    model: string,
    inputs: Record<string, unknown>
  ) => Promise<{ response?: string; description?: string }>;
}

interface Env {
  AI?: AiBinding;
  EXTERNAL_AI_KEY?: string;
}

interface GenerateRequestBody {
  mode: 'summary' | 'flashcards' | 'mindmap' | 'slides' | 'infographic' | 'chat';
  rawText?: string;
  imageDataUrl?: string;
  customApiKey?: string;
  question?: string;
  chatHistory?: { role: 'user' | 'ai'; text: string }[];
}

function cleanJsonResponse(text: string): string {
  return text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const headers = { 'Content-Type': 'application/json' };

  try {
    const body = (await context.request.json()) as GenerateRequestBody;
    const externalKey =
      body.customApiKey?.trim() || context.env.EXTERNAL_AI_KEY?.trim();

    let combinedMaterial = body.rawText?.trim() || '';

    // Jika materi berupa foto dan memakai Cloudflare AI, baca teks/isi gambar terlebih dahulu
    if (
      body.imageDataUrl &&
      body.imageDataUrl.startsWith('data:') &&
      context.env.AI &&
      !externalKey
    ) {
      const base64Data = body.imageDataUrl.split(',')[1];
      if (base64Data) {
        const binaryStr = atob(base64Data);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        const visionRes = await context.env.AI.run(
          '@cf/llava-hf/llava-1.5-7b-hf',
          {
            image: Array.from(bytes),
            prompt:
              'Transkripsikan seluruh tulisan dan jelaskan konsep penting yang ada pada gambar catatan pelajaran ini secara lengkap.',
            max_tokens: 800,
          }
        );

        const extractedFromImage =
          visionRes.description || visionRes.response || '';
        combinedMaterial = `${extractedFromImage}\n\n${combinedMaterial}`.trim();
      }
    }

    const materialText = combinedMaterial
      ? `Materi referensi:\n${combinedMaterial.slice(0, 20000)}`
      : 'Tidak ada teks materi yang ditemukan.';

    let systemPrompt =
      'Kamu adalah tutor belajar untuk platform Nation Study yang menjawab dalam Bahasa Indonesia secara jelas dan terstruktur.';
    let userPrompt = '';
    let expectJson = false;

    switch (body.mode) {
      case 'summary':
        userPrompt = `Buatlah rangkuman materi berikut dalam Bahasa Indonesia yang terstruktur, jelas, dan mudah dipelajari. Gunakan poin-poin penting, definisi istilah kunci, dan kesimpulan singkat. Langsung ke isi tanpa basa-basi pembuka.\n\n${materialText}`;
        break;

      case 'flashcards':
        expectJson = true;
        systemPrompt +=
          ' Kembalikan HANYA objek JSON valid tanpa teks tambahan atau markdown.';
        userPrompt = `Buatlah 8 kartu flashcard tanya-jawab dalam Bahasa Indonesia berdasarkan materi berikut. Format wajib:
{"flashcards":[{"question":"pertanyaan singkat","answer":"jawaban jelas dan ringkas"}]}

${materialText}`;
        break;

      case 'mindmap':
        userPrompt = `Buatlah diagram peta konsep menggunakan sintaks Mermaid.js (tipe mindmap) dalam Bahasa Indonesia berdasarkan materi berikut.
Aturan wajib:
1. Baris pertama wajib: mindmap
2. Baris kedua wajib:   root((Judul Topik Utama))
3. Gunakan indentasi 2 spasi untuk setiap cabang dan sub-cabang.
4. JANGAN gunakan tanda kurung (), tanda kutip "", titik koma, atau simbol khusus di dalam teks cabang.
5. Kembalikan HANYA kode Mermaid mentah tanpa blok \`\`\`mermaid.

${materialText}`;
        break;

      case 'slides':
        expectJson = true;
        systemPrompt +=
          ' Kembalikan HANYA objek JSON valid tanpa teks tambahan atau markdown.';
        userPrompt = `Ubah materi berikut menjadi 5 slide presentasi belajar yang ringkas dalam Bahasa Indonesia. Setiap slide memiliki judul dan 3 poin utama. Format wajib:
{"slides":[{"title":"Judul Slide","points":["Poin 1","Poin 2","Poin 3"]}]}

${materialText}`;
        break;

      case 'infographic':
        expectJson = true;
        systemPrompt +=
          ' Kembalikan HANYA objek JSON valid tanpa teks tambahan atau markdown.';
        userPrompt = `Ekstrak inti materi berikut menjadi data infografik belajar dalam Bahasa Indonesia. Format wajib:
{"headline":"Judul Utama Menarik","subtitle":"Subjudul singkat 1 kalimat","keyStats":[{"label":"Aspek 1","value":"Inti 1"},{"label":"Aspek 2","value":"Inti 2"},{"label":"Aspek 3","value":"Inti 3"}],"takeaways":["Poin kesimpulan 1","Poin kesimpulan 2","Poin kesimpulan 3","Poin kesimpulan 4"]}

${materialText}`;
        break;

      case 'chat': {
        const historyText = (body.chatHistory || [])
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'Pelajar' : 'Tutor AI'}: ${m.text}`)
          .join('\n');
        userPrompt = `Jawab pertanyaan pelajar berdasarkan materi berikut secara ramah, jelas, dan langsung ke inti.\n\n${materialText}\n\nRiwayat percakapan:\n${historyText}\n\nPertanyaan Pelajar: ${body.question || ''}`;
        break;
      }

      default:
        return new Response(
          JSON.stringify({ error: 'Mode fitur tidak dikenali.' }),
          { status: 400, headers }
        );
    }

    // JALUR 1: Jika pengguna mengisi API Key eksternal (Groq / OpenRouter)
    if (externalKey) {
      const isGroq = externalKey.startsWith('gsk_');
      const endpoint = isGroq
        ? '[https://api.groq.com/openai/v1/chat/completions](https://api.groq.com/openai/v1/chat/completions)'
        : '[https://openrouter.ai/api/v1/chat/completions](https://openrouter.ai/api/v1/chat/completions)';
      const modelName = isGroq
        ? 'llama-3.3-70b-versatile'
        : 'meta-llama/llama-3.3-70b-instruct:free';

      const extRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${externalKey}`,
        },
        body: JSON.stringify({
          model: modelName,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.4,
        }),
      });

      const extData = (await extRes.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string };
      };

      if (!extRes.ok) {
        return new Response(
          JSON.stringify({
            error: extData.error?.message || 'Gagal menghubungi API AI eksternal.',
          }),
          { status: extRes.status, headers }
        );
      }

      const rawOutput = extData.choices?.[0]?.message?.content?.trim() || '';
      const finalResult = expectJson ? cleanJsonResponse(rawOutput) : rawOutput;

      return new Response(JSON.stringify({ result: finalResult }), {
        status: 200,
        headers,
      });
    }

    // JALUR 2 (DEFAULT): Menggunakan Cloudflare Workers AI bawaan (Tanpa API Key)
    if (!context.env.AI) {
      return new Response(
        JSON.stringify({
          error:
            'AI belum terhubung. Aktifkan Workers AI Binding bernama "AI" di pengaturan Cloudflare Pages, atau masukkan API Key di menu Pengaturan.',
        }),
        { status: 400, headers }
      );
    }

    const aiResponse = await context.env.AI.run(
      '@cf/meta/llama-3.1-8b-instruct',
      {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 1500,
        temperature: 0.4,
      }
    );

    const rawTextOutput = aiResponse.response?.trim() || '';
    if (!rawTextOutput) {
      return new Response(
        JSON.stringify({ error: 'AI tidak mengembalikan jawaban. Coba ulangi.' }),
        { status: 500, headers }
      );
    }

    const finalOutput = expectJson
      ? cleanJsonResponse(rawTextOutput)
      : rawTextOutput;

    return new Response(JSON.stringify({ result: finalOutput }), {
      status: 200,
      headers,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Terjadi kesalahan pada server.',
      }),
      { status: 500, headers }
    );
  }
};
