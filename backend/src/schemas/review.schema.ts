import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ReviewStatus } from '../common/enums';

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review {
  @Prop({ type: Types.ObjectId, ref: 'Provider', required: true })
  providerId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rating!: number;

  @Prop({ type: String, default: '' })
  comment!: string;

  @Prop({
    type: String,
    enum: ReviewStatus,
    default: ReviewStatus.PUBLISHED,
  })
  status!: ReviewStatus;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);

ReviewSchema.index({ providerId: 1, userId: 1 }, { unique: true });
ReviewSchema.index({ providerId: 1, status: 1, createdAt: -1 });
