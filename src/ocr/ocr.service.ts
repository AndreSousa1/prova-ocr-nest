import { Injectable } from '@nestjs/common';
import { ImageAnnotatorClient } from '@google-cloud/vision';

@Injectable()
export class OcrService {
  private client = new ImageAnnotatorClient({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
  });

  async extractText(localPath: string): Promise<string> {
    const [res] = await this.client.documentTextDetection(localPath);
    const text =
      res?.fullTextAnnotation?.text ??
      res?.textAnnotations?.[0]?.description ??
      '';
    return text.trim();
  }
}
