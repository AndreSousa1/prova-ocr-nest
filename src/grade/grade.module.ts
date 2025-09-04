import { Module } from '@nestjs/common';
import { GradeController } from './grade.controller';
import { OcrModule } from '../ocr/ocr.module';
import { GradingModule } from '../grading/grading.module';

@Module({
  imports: [OcrModule, GradingModule],
  controllers: [GradeController],
})
export class GradeModule {}
