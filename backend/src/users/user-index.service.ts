import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';

@Injectable()
export class UserIndexService implements OnModuleInit {
  private readonly logger = new Logger(UserIndexService.name);

  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async onModuleInit() {
    const collection = this.userModel.collection;

    try {
      const indexes = await collection.indexes();
      for (const index of indexes) {
        const key = index.key as Record<string, unknown> | undefined;
        if (!index.name || index.name === '_id_') continue;

        const isLegacyEmail = key?.email === 1 && !index.sparse;
        const isLegacyPhone = key?.phone === 1 && !index.sparse;

        if (isLegacyEmail || isLegacyPhone) {
          await collection.dropIndex(index.name);
          this.logger.log(`Dropped legacy user index: ${index.name}`);
        }
      }
    } catch (error) {
      this.logger.warn(`Legacy user index cleanup skipped: ${String(error)}`);
    }

    try {
      await collection.updateMany({ email: null }, { $unset: { email: '' } });
      await collection.updateMany({ phone: null }, { $unset: { phone: '' } });
      await this.userModel.syncIndexes();
      this.logger.log('User indexes synced');
    } catch (error) {
      this.logger.warn(`User index sync issue: ${String(error)}`);
    }
  }
}
