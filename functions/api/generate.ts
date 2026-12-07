interface Env {
  GEMINI_API_KEY?: string;
}

interface GenerateRequestBody {
  mode: 'summary' | 'flashcards' | 'mindmap' | 'slides' | 'infographic' | 'chat';
  rawText?: string;
  imageDataUrl?: string;
  customApiKey?: string;
  question?: string;
  chatHistory?: { role: 'user' | 'ai'; text: string }[];
}

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const headers = {
    'Content-Type': 'application/json',
  };

  try {
    const body = (await context.request.json()) as GenerateRequestBody;
    const apiKey = body.customApiKey?.trim() || context.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return new Response(
        JSON.stringify({
          error:
            'API Key Gemini belum diatur. Tambahkan GEMINI_API_KEY di Environment Variables Cloudflare Pages atau isi di menu Pengaturan.',
        }),
        { status: 400, headers }
      );
    }

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [];

    // Sertakan gambar jika sumber materi berupa foto
    if (body.imageDataUrl && body.imageDataUrl.startsWith('data:')) {
      const match = body.imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }

    const materialText = body.rawText?.trim()
      ? `Materi referensi:\n${body.rawText.slice(0, 28000)}`
      : 'Gunakan materi yang terlihat pada gambar di atas.';

    let prompt = '';
    let expectJson = false;

    switch (body.mode) {
      case 'summary':
        prompt = `Kamu adalah tutor belajar untuk platform Nation Study. Buatlah rangkuman materi berikut dalam Bahasa Indonesia yang terstruktur, jelas, dan mudah dipelajari. Gunakan poin-poin penting, definisi istilah kunci, dan kesimpulan singkat. Jangan gunakan basa-basi pembuka.\n\n${materialText}`;
        break;

      case 'flashcards':
        expectJson = true;
        prompt = `Buatlah 8 hingga 12 kartu flashcard tanya-jawab dalam Bahasa Indonesia berdasarkan materi berikut untuk menguji pemahaman pelajar. Kembalikan HANYA JSON valid dengan format:
{"flashcards":[{"question":"pertanyaan singkat","answer":"jawaban jelas dan ringkas"}]}

${materialText}`;
        break;

      case 'mindmap':
        prompt = `Buatlah diagram peta konsep menggunakan sintaks Mermaid.js (tipe mindmap) dalam Bahasa Indonesia berdasarkan materi berikut.
Aturan ketat:
1. Baris pertama wajib: mindmap
2. Baris kedua wajib:   root((Judul Topik Utama))
3. Gunakan indentasi 2 spasi untuk setiap cabang dan sub-cabang.
4. JANGAN gunakan tanda kurung (), tanda kutip "", titik koma, atau simbol khusus di dalam teks cabang agar diagram tidak error.
5. Kembalikan HANYA kode Mermaid mentah tanpa blok \`\`\`mermaid.

${materialText}`;
        break;

      case 'slides':
        expectJson = true;
        prompt = `Ubah materi berikut menjadi 5 hingga 7 slide presentasi belajar yang ringkas dan padat dalam Bahasa Indonesia. Setiap slide memiliki judul dan 3-4 poin utama. Kembalikan HANYA JSON valid dengan format:
{"slides":[{"title":"Judul Slide","points":["Poin 1","Poin 2","Poin 3"]}]}

${materialText}`;
        break;

      case 'infographic':
        expectJson = true;
        prompt = `Ekstrak inti materi berikut menjadi data infografik belajar dalam Bahasa Indonesia. Kembalikan HANYA JSON valid dengan format:
{"headline":"Judul Utama Menarik","subtitle":"Subjudul singkat 1 kalimat","keyStats":[{"label":"Konsep / Aspek","value":"Nilai / Inti Singkat"}],"takeaways":["Poin kesimpulan 1","Poin kesimpulan 2","Poin kesimpulan 3","Poin kesimpulan 4"]}
(Isi keyStats sebanyak 3 item dan takeaways sebanyak 4 item).

${materialText}`;
        break;

      case 'chat': {
        const historyText = (body.chatHistory || [])
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'Pelajar' : 'Tutor AI'}: ${m.text}`)
          .join('\n');
        prompt = `Kamu adalah asisten belajar Nation Study yang ramah, cerdas, dan fokus membantu pelajar memahami materi berikut dalam Bahasa Indonesia. Jawab pertanyaan pelajar secara jelas, langsung ke inti, dan berikan contoh jika perlu.

${materialText}

Riwayat percakapan sebelumnya:
${historyText}

Pertanyaan Pelajar: ${body.question || ''}`;
        break;
      }

      default:
        return new Response(JSON.stringify({ error: 'Mode fitur tidak dikenali.' }), {
          status: 400,
          headers,
        });
    }

    parts.push({ text: prompt });

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.4,
          ...(expectJson ? { responseMimeType: 'application/json' } : {}),
        },
      }),
    });

    const geminiData = (await geminiRes.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      error?: { message?: string };
    };

    if (!geminiRes.ok) {
      return new Response(
        JSON.stringify({
          error: geminiData.error?.message || 'Gagal menghubungi layanan Gemini AI.',
        }),
        { status: geminiRes.status, headers }
      );
    }

    const outputText =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

    if (!outputText) {
      return new Response(
        JSON.stringify({ error: 'AI tidak mengembalikan jawaban. Coba ulangi.' }),
        { status: 500, headers }
      );
    }

    return new Response(JSON.stringify({ result: outputText }), {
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
