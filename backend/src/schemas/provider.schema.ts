import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ProviderStatus } from '../common/enums';

export type ProviderDocument = Provider & Document;

@Schema({ timestamps: true })
export class Provider {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  businessName!: string;

  @Prop({ required: true, trim: true })
  bio!: string;

  @Prop({ type: Number, required: true, min: 0 })
  experienceYears!: number;

  @Prop({ required: true, trim: true })
  city!: string;

  @Prop({ type: [String], default: [] })
  serviceAreas!: string[];

  @Prop({ required: true, trim: true })
  whatsapp!: string;

  @Prop({ type: String, default: null })
  phone!: string | null;

  @Prop({ type: [String], default: [] })
  portfolioImages!: string[];

  @Prop({
    type: String,
    enum: ProviderStatus,
    default: ProviderStatus.PENDING,
  })
  status!: ProviderStatus;

  @Prop({ type: String, default: null })
  rejectionReason!: string | null;

  @Prop({ type: Number, default: 0 })
  avgRating!: number;

  @Prop({ type: Number, default: 0 })
  reviewCount!: number;
}

export const ProviderSchema = SchemaFactory.createForClass(Provider);

ProviderSchema.index({ categoryId: 1, city: 1, status: 1 });
ProviderSchema.index({ status: 1, avgRating: -1 });
