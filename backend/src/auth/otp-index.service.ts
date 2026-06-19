import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Otp, OtpDocument } from '../schemas/otp.schema';

@Injectable()
export class OtpIndexService implements OnModuleInit {
  private readonly logger = new Logger(OtpIndexService.name);

  constructor(@InjectModel(Otp.name) private otpModel: Model<OtpDocument>) {}

  async onModuleInit() {
    const collection = this.otpModel.collection;

    try {
      const indexes = await collection.indexes();
      for (const index of indexes) {
        const key = index.key as Record<string, unknown> | undefined;
        if (index.name && key && 'phone' in key) {
          await collection.dropIndex(index.name);
          this.logger.log(`Dropped legacy OTP index: ${index.name}`);
        }
      }
    } catch (error) {
      this.logger.warn(`Legacy OTP index cleanup skipped: ${String(error)}`);
    }

    try {
      await collection.deleteMany({ identifier: { $exists: false } });
      await this.otpModel.syncIndexes();
      this.logger.log('OTP indexes synced');
    } catch (error) {
      this.logger.warn(`OTP index sync issue: ${String(error)}`);
    }
  }
}
