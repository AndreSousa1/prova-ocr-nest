# 📘 Prova OCR API

API desenvolvida em **NestJS** que:

1. Recebe uma foto de uma prova escrita (`POST /grade`).
2. Utiliza o **Google Cloud Vision** para extrair o texto via OCR.
3. Envia o texto para o **Google Gemini** para correção automática.
4. Retorna uma nota final e feedback para o aluno.

---

## 🚀 Tecnologias

- [NestJS](https://nestjs.com/) (framework Node.js)
- [Google Cloud Vision API](https://cloud.google.com/vision)
- [Google Gemini API](https://ai.google.dev)
- [Multer](https://github.com/expressjs/multer) para upload de imagens
- [Swagger](https://swagger.io/) para documentação interativa

---

## ⚙️ Configuração

### 1. Dependências

```bash
npm install

### 2. Variáveis de ambiente

Crie um arquivo .env na raiz com:

# Porta da API
PORT=3000

# Google Gemini
GEMINI_API_KEY=sua_chave_gemini_aqui
GRADER_PROVIDER=GEMINI

# Google Vision
GOOGLE_APPLICATION_CREDENTIALS=C:\Users\User\Desktop\prova-ocr-xxxxx.json

# Modo mock (true/false)
MOCK_OPENAI=false

### 3. Subir a API
npm run start:dev
Acesse em: http://localhost:3000

###📤 Testando o upload
curl -F "foto=@C:/Users/User/Desktop/prova.jpg;type=image/jpeg" http://localhost:3000/grade

Resposta esperada (exemplo):
{
  "ok": true,
  "ocr_preview": "1) (5 pontos) Descreva formalmente...",
  "resultado": {
    "itens": [
      { "questao": "Q1", "correta": true, "comentario": "Soma correta", "nota": 1 },
      { "questao": "Q2", "correta": false, "comentario": "Resposta incorreta", "nota": 0 }
    ],
    "nota_final": 5,
    "observacoes_ocr": ""
  }
}
```
