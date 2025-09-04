// src/grade/grade.controller.ts
import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as fs from 'fs';
import { OcrService } from '../ocr/ocr.service';
import { GradingService, GradeResult } from '../grading/grading.service';

// (Opcional) DTO simples caso queira receber gabarito via multipart
class GabaritoDto {
  gabarito?: string; // JSON string ex.: {"Q1":"4","Q2":"Brasília"}
}

@Controller('grade')
export class GradeController {
  constructor(
    private readonly ocr: OcrService,
    private readonly grading: GradingService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('foto', {
      dest: './uploads',
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (_req, file, cb) => {
        const ok = ['image/jpeg', 'image/png'].includes(file.mimetype);
        cb(ok ? null : new BadRequestException('Apenas JPEG ou PNG'), ok);
      },
    }),
  )
  async handle(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: GabaritoDto,
  ) {
    if (!file) {
      throw new BadRequestException('Envie a imagem no campo "foto".');
    }

    try {
      const text: string = await this.ocr.extractText(file.path);
      if (!text) {
        throw new BadRequestException('OCR não encontrou texto.');
      }

      // Se quiser usar gabarito opcional vindo do body ou do .env
      let gabarito: Record<string, string> | undefined;
      const gabaritoStr = body?.gabarito ?? process.env.GABARITO_JSON;
      if (gabaritoStr) {
        try {
          gabarito = JSON.parse(gabaritoStr) as Record<string, string>;
        } catch {
          throw new BadRequestException('GABARITO_JSON inválido (não é JSON).');
        }
      }

      const result: GradeResult = await this.grading.grade(text, gabarito);

      return {
        ok: true,
        ocr_preview: text.slice(0, 500),
        resultado: result,
      };
    } finally {
      try {
        if (file?.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      } catch {
        // ignore erro de limpeza
      }
    }
  }
}
