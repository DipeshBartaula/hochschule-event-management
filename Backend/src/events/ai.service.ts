import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class AiService {
  async generateEventBanner(
    eventName: string,
    category: string,
    description: string,
  ): Promise<Buffer> {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;
    const model = process.env.CLOUDFLARE_AI_MODEL || '@cf/black-forest-labs/flux-1-schnell';

    if (!accountId || !apiToken) {
      throw new HttpException('Cloudflare credentials not configured', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const prompt = `Professional event banner for "${eventName}", ${category} category. ${description.slice(0, 100)}. High quality, vibrant, modern design, no text`;

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Cloudflare API Error:', errorText);
      throw new HttpException(`AI generation failed: ${response.statusText}`, HttpStatus.BAD_REQUEST);
    }

    const result = await response.json();
    const base64Image = result.result?.image || result.image;
    
    if (!base64Image) {
      throw new HttpException('No image in response', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    return Buffer.from(base64Image, 'base64');
  }
}
