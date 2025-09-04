import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OcrModule } from './ocr/ocr.module';
import { GradingModule } from './grading/grading.module';
import { GradeModule } from './grade/grade.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    OcrModule,
    GradingModule,
    GradeModule,
  ],
  controllers: [AppController], // <-- adiciona aqui
})
export class AppModule {}
