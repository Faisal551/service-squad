import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRole } from '../common/enums';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ type: String, unique: true, sparse: true, lowercase: true, trim: true })
  email?: string;

  @Prop({ type: String, unique: true, sparse: true, trim: true })
  phone?: string;

  @Prop({ type: Boolean, default: false })
  phoneVerified!: boolean;

  @Prop({ type: Boolean, default: false })
  emailVerified!: boolean;

  @Prop({ required: true, select: false })
  password!: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.CUSTOMER })
  role!: UserRole;

  @Prop({ type: String, default: null })
  avatar!: string | null;

  @Prop({ type: String, select: false, default: null })
  refreshToken!: string | null;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const sanitized = ret as unknown as Record<string, unknown>;
    delete sanitized.password;
    delete sanitized.refreshToken;
    delete sanitized.__v;
    return sanitized;
  },
});
