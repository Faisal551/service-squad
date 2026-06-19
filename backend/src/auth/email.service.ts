import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {}

  private isConfigured(): boolean {
    const skip = this.configService.get<boolean>('email.skip');
    const host = this.configService.get<string>('email.smtpHost');
    const user = this.configService.get<string>('email.smtpUser');
    const pass = this.configService.get<string>('email.smtpPass');
    return !skip && !!host && !!user && !!pass;
  }

  async sendOtpEmail(email: string, code: string): Promise<void> {
    if (!this.isConfigured()) {
      const devOtp = this.configService.get<string>('email.devOtp');
      this.logger.warn(
        `Email OTP skipped — use dev OTP ${devOtp} for ${email}`,
      );
      return;
    }

    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: this.configService.get<string>('email.smtpHost'),
      port: this.configService.get<number>('email.smtpPort'),
      secure: this.configService.get<boolean>('email.smtpSecure'),
      auth: {
        user: this.configService.get<string>('email.smtpUser'),
        pass: this.configService.get<string>('email.smtpPass'),
      },
    });

    const from = this.configService.get<string>('email.from');

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Service Squad verification code',
      text: `Your Service Squad verification code is: ${code}`,
      html: `<p>Your Service Squad verification code is: <strong>${code}</strong></p>`,
    });

    this.logger.log(`OTP email sent to ${email}`);
  }
}
