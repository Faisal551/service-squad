import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ReviewStatus } from '../common/enums';
import { buildPaginationMeta } from '../common/dto/pagination.dto';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { Provider, ProviderDocument } from '../schemas/provider.schema';
import { ProvidersService } from '../providers/providers.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name)
    private reviewModel: Model<ReviewDocument>,
    @InjectModel(Provider.name)
    private providerModel: Model<ProviderDocument>,
    private providersService: ProvidersService,
  ) {}

  async findByProvider(providerId: string): Promise<ReviewDocument[]> {
    return this.reviewModel
      .find({
        providerId: new Types.ObjectId(providerId),
        status: ReviewStatus.PUBLISHED,
      })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllAdmin(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.reviewModel
        .find()
        .populate('userId', 'name email')
        .populate('providerId', 'businessName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.reviewModel.countDocuments(),
    ]);

    return {
      data,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async create(
    userId: string,
    providerId: string,
    dto: CreateReviewDto,
  ): Promise<ReviewDocument> {
    const provider = await this.providerModel.findById(providerId);

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    if (provider.userId.toString() === userId) {
      throw new ForbiddenException('You cannot review your own profile');
    }

    const existing = await this.reviewModel.findOne({
      providerId: new Types.ObjectId(providerId),
      userId: new Types.ObjectId(userId),
    });

    if (existing) {
      throw new ConflictException('You have already reviewed this provider');
    }

    const review = await this.reviewModel.create({
      providerId: new Types.ObjectId(providerId),
      userId: new Types.ObjectId(userId),
      rating: dto.rating,
      comment: dto.comment ?? '',
      status: ReviewStatus.PUBLISHED,
    });

    await this.providersService.updateRatingStats(providerId);

    return this.reviewModel
      .findById(review._id)
      .populate('userId', 'name avatar')
      .exec() as Promise<ReviewDocument>;
  }

  async update(
    userId: string,
    reviewId: string,
    dto: UpdateReviewDto,
  ): Promise<ReviewDocument> {
    const review = await this.reviewModel.findById(reviewId);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own reviews');
    }

    const updated = await this.reviewModel
      .findByIdAndUpdate(reviewId, { $set: dto }, { new: true })
      .populate('userId', 'name avatar')
      .exec();

    await this.providersService.updateRatingStats(review.providerId.toString());

    return updated!;
  }

  async remove(userId: string, reviewId: string, isAdmin = false): Promise<{ message: string }> {
    const review = await this.reviewModel.findById(reviewId);

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (!isAdmin && review.userId.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const providerId = review.providerId.toString();
    await this.reviewModel.findByIdAndDelete(reviewId);
    await this.providersService.updateRatingStats(providerId);

    return { message: 'Review deleted successfully' };
  }

  async updateStatus(
    reviewId: string,
    status: ReviewStatus,
  ): Promise<ReviewDocument> {
    const review = await this.reviewModel.findByIdAndUpdate(
      reviewId,
      { $set: { status } },
      { new: true },
    );

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    await this.providersService.updateRatingStats(review.providerId.toString());

    return review;
  }
}
