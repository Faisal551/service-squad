import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TwilioService {
  private readonly logger = new Logger(TwilioService.name);

  constructor(private configService: ConfigService) {}

  private isConfigured(): boolean {
    const skip = this.configService.get<boolean>('twilio.skip');
    const sid = this.configService.get<string>('twilio.accountSid');
    const token = this.configService.get<string>('twilio.authToken');
    const from = this.configService.get<string>('twilio.fromNumber');
    return !skip && !!sid && !!token && !!from;
  }

  async sendOtpSms(phone: string, code: string): Promise<void> {
    if (!this.isConfigured()) {
      const devOtp = this.configService.get<string>('twilio.devOtp');
      this.logger.warn(
        `Twilio skipped — use dev OTP ${devOtp} for ${phone}`,
      );
      return;
    }

    const accountSid = this.configService.get<string>('twilio.accountSid')!;
    const authToken = this.configService.get<string>('twilio.authToken')!;
    const fromNumber = this.configService.get<string>('twilio.fromNumber')!;

    const twilio = await import('twilio');
    const client = twilio.default(accountSid, authToken);

    await client.messages.create({
      body: `Your Service Squad verification code is: ${code}`,
      from: fromNumber,
      to: phone.startsWith('+') ? phone : `+${phone}`,
    });

    this.logger.log(`OTP SMS sent to ${phone}`);
  }
}
