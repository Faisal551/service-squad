import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { normalizePhone, isValidPakistaniPhone, PAKISTANI_PHONE_ERROR } from '../common/phone.util';
import { Otp, OtpChannel, OtpDocument } from '../schemas/otp.schema';
import { User, UserDocument } from '../schemas/user.schema';
import { EmailService } from './email.service';
import { TwilioService } from './twilio.service';
import { SendOtpDto } from './dto/send-otp.dto';

@Injectable()
export class OtpService {
  constructor(
    @InjectModel(Otp.name) private otpModel: Model<OtpDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private twilioService: TwilioService,
    private emailService: EmailService,
    private configService: ConfigService,
  ) {}

  private isSkipMode(): boolean {
    return this.configService.get<boolean>('twilio.skip') !== false;
  }

  private getDevOtp(): string {
    return this.configService.get<string>('twilio.devOtp') ?? '1234';
  }

  private generateCode(): string {
    if (this.isSkipMode()) {
      return this.getDevOtp();
    }
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  private resolveIdentifier(
    channel: OtpChannel,
    value: string,
  ): string {
    return channel === 'email' ? value.toLowerCase().trim() : normalizePhone(value);
  }

  async sendOtp(dto: SendOtpDto): Promise<{ message: string; devMode: boolean }> {
    const hasEmail = !!dto.email?.trim();
    const hasPhone = !!dto.phone?.trim();

    if (hasEmail === hasPhone) {
      throw new BadRequestException('Provide either email or phone');
    }

    if (hasPhone) {
      return this.sendChannelOtp('phone', dto.phone!);
    }

    return this.sendChannelOtp('email', dto.email!);
  }

  private async assertIdentifierAvailable(
    channel: OtpChannel,
    rawValue: string,
  ): Promise<void> {
    if (channel === 'phone') {
      const phone = normalizePhone(rawValue);
      const existing = await this.userModel.findOne({ phone });
      if (existing) {
        throw new ConflictException('Phone number already registered');
      }
      return;
    }

    const email = rawValue.toLowerCase().trim();
    const existing = await this.userModel.findOne({ email });
    if (existing) {
      throw new ConflictException('Email already registered');
    }
  }

  private async sendChannelOtp(
    channel: OtpChannel,
    rawValue: string,
  ): Promise<{ message: string; devMode: boolean }> {
    if (channel === 'phone' && !isValidPakistaniPhone(rawValue)) {
      throw new BadRequestException(PAKISTANI_PHONE_ERROR);
    }

    await this.assertIdentifierAvailable(channel, rawValue);

    const identifier = this.resolveIdentifier(channel, rawValue);
    const code = this.generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.otpModel.findOneAndUpdate(
      { identifier },
      { $set: { identifier, channel, code, expiresAt } },
      { upsert: true, new: true },
    );

    if (channel === 'phone') {
      await this.twilioService.sendOtpSms(identifier, code);
    } else {
      await this.emailService.sendOtpEmail(identifier, code);
    }

    const devMode = this.isSkipMode();
    return {
      message: devMode
        ? `Development mode: use OTP ${this.getDevOtp()}`
        : channel === 'phone'
          ? 'OTP sent to your phone'
          : 'OTP sent to your email',
      devMode,
    };
  }

  async verifyOtp(
    channel: OtpChannel,
    rawValue: string,
    code: string,
  ): Promise<void> {
    const identifier = this.resolveIdentifier(channel, rawValue);
    const devOtp = this.getDevOtp();

    if (this.isSkipMode() && code === devOtp) {
      await this.otpModel.deleteOne({ identifier });
      return;
    }

    const record = await this.otpModel.findOne({ identifier, channel });

    if (!record) {
      throw new UnauthorizedException('OTP expired or not found. Request a new code.');
    }

    if (record.expiresAt < new Date()) {
      await this.otpModel.deleteOne({ identifier });
      throw new UnauthorizedException('OTP expired. Request a new code.');
    }

    if (record.code !== code) {
      throw new UnauthorizedException('Invalid OTP');
    }

    await this.otpModel.deleteOne({ identifier });
  }
}
