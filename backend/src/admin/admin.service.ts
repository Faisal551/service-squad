import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProviderStatus, ReviewStatus } from '../common/enums';
import { Provider, ProviderDocument } from '../schemas/provider.schema';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { ProvidersService } from '../providers/providers.service';
import { ReviewsService } from '../reviews/reviews.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Provider.name)
    private providerModel: Model<ProviderDocument>,
    @InjectModel(Review.name)
    private reviewModel: Model<ReviewDocument>,
    private providersService: ProvidersService,
    private reviewsService: ReviewsService,
  ) {}

  async getDashboard() {
    const [pendingProviders, approvedProviders, totalReviews] = await Promise.all([
      this.providerModel.countDocuments({ status: ProviderStatus.PENDING }),
      this.providerModel.countDocuments({ status: ProviderStatus.APPROVED }),
      this.reviewModel.countDocuments(),
    ]);

    return { pendingProviders, approvedProviders, totalReviews };
  }

  listProviders(status?: ProviderStatus, page = 1, limit = 10) {
    return this.providersService.findAllAdmin(status, page, limit);
  }

  approveProvider(id: string) {
    return this.providersService.approve(id);
  }

  rejectProvider(id: string, reason: string) {
    return this.providersService.reject(id, reason);
  }

  suspendProvider(id: string) {
    return this.providersService.suspend(id);
  }

  listReviews(page = 1, limit = 10) {
    return this.reviewsService.findAllAdmin(page, limit);
  }

  updateReviewStatus(id: string, status: ReviewStatus) {
    return this.reviewsService.updateStatus(id, status);
  }

  deleteReview(adminUserId: string, id: string) {
    return this.reviewsService.remove(adminUserId, id, true);
  }
}
