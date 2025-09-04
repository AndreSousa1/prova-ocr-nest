import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface GradeItem {
  questao: string;
  correta: boolean;
  comentario: string;
  nota: number;
}
export interface GradeResult {
  itens: GradeItem[];
  nota_final: number;
  observacoes_ocr?: string;
}

function extractJsonFromText(text: string): string {
  // 1) tenta bloco ```json ... ```
  const fenceJson = text.match(/```json\s*([\s\S]*?)```/i);
  if (fenceJson?.[1]) return fenceJson[1].trim();

  // 2) tenta bloco ``` ... ```
  const fence = text.match(/```\s*([\s\S]*?)```/);
  if (fence?.[1]) return fence[1].trim();

  // 3) tenta pegar o primeiro objeto JSON no texto (contagem de chaves)
  let start = -1,
    depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        return text.slice(start, i + 1).trim();
      }
    }
  }
  return text.trim(); // fallback
}

@Injectable()
export class GradingService {
  private client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  private buildPrompt(text: string, gabarito?: Record<string, string>): string {
    const regraGabarito = gabarito
      ? `
Use este GABARITO oficial (case-insensitive; ignore pontuação simples):
${JSON.stringify(gabarito, null, 2)}
Se a questão não estiver no gabarito, avalie normalmente.`
      : 'Avalie normalmente.';

    return `
Você é um corretor de provas.
${regraGabarito}

Regras:
1) Para cada questão: "correta" (true/false), "comentario" (curto), "nota" (0 a 1).
2) Calcule "nota_final" (0 a 10).
3) Se o OCR estiver confuso, inclua "observacoes_ocr".

Responda **APENAS** em JSON válido no formato:
{
  "itens": [
    { "questao": "Q1", "correta": true, "comentario": "string", "nota": 1.0 }
  ],
  "nota_final": 8.5,
  "observacoes_ocr": "string opcional"
}

TEXTO (OCR):
"""${text}"""
`.trim();
  }

  async grade(
    extractedText: string,
    gabarito?: Record<string, string>,
  ): Promise<GradeResult> {
    if (process.env.MOCK_OPENAI === 'true') {
      const linhas = extractedText.split(/\r?\n/).filter(Boolean);
      const itens = linhas.slice(0, 3).map((l, i) => ({
        questao: `Q${i + 1}`,
        correta: true,
        comentario: `Mock: "${l.slice(0, 60)}"`,
        nota: 1,
      }));
      return {
        itens,
        nota_final: Math.min(
          10,
          (itens.reduce((s, it) => s + it.nota, 0) * 10) /
            Math.max(1, itens.length),
        ),
        observacoes_ocr: 'MOCK_OPENAI=true (sem LLM).',
      };
    }

    try {
      const model = this.client.getGenerativeModel({
        model: 'gemini-2.5-flash', // mantém este ou outro compatível
      });

      const prompt = this.buildPrompt(extractedText, gabarito);

      // 🔒 Pede JSON direto
      const resp = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          // (Opcional) você pode definir responseSchema aqui para ficar mais estrito
        },
      });

      let content = resp.response.text();

      // Plano B: se mesmo assim vier com crases/markdown
      if (!content.trim().startsWith('{')) {
        content = extractJsonFromText(content);
      }

      const parsed = JSON.parse(content) as GradeResult;

      if (
        !parsed ||
        !Array.isArray(parsed.itens) ||
        typeof parsed.nota_final !== 'number'
      ) {
        throw new Error('Formato de JSON inesperado do modelo.');
      }
      return parsed;
    } catch (e) {
      // Log opcional do bruto para depurar:
      console.error('Gemini raw error:', e);
      throw new InternalServerErrorException(
        'Falha ao corrigir com a Gemini API.',
      );
    }
  }
}
