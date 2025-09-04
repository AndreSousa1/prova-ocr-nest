import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    // Tipagem explícita evita any/error
    appController = moduleRef.get<AppController>(AppController);
  });

  it('should return "OK"', () => {
    expect(appController.root()).toBe('OK');
  });
});
