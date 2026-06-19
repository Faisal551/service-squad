import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { ProviderStatus, ReviewStatus, UserRole } from '../common/enums';
import { Provider, ProviderDocument } from '../schemas/provider.schema';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { User, UserDocument } from '../schemas/user.schema';
import {
  CreateProviderDto,
  QueryProvidersDto,
  UpdateProviderDto,
} from './dto/provider.dto';
import { buildPaginationMeta } from '../common/dto/pagination.dto';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectModel(Provider.name)
    private providerModel: Model<ProviderDocument>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel(Review.name)
    private reviewModel: Model<ReviewDocument>,
  ) {}

  private populateQuery() {
    return this.providerModel
      .find()
      .populate('categoryId', 'name slug icon')
      .populate('userId', 'name email avatar');
  }

  async findAllPublic(query: QueryProvidersDto): Promise<ProviderDocument[]> {
    const filter: FilterQuery<ProviderDocument> = {
      status: ProviderStatus.APPROVED,
    };

    if (query.categoryId) {
      filter.categoryId = new Types.ObjectId(query.categoryId);
    }

    if (query.city) {
      filter.city = new RegExp(query.city, 'i');
    }

    if (query.search) {
      filter.$or = [
        { businessName: new RegExp(query.search, 'i') },
        { bio: new RegExp(query.search, 'i') },
        { city: new RegExp(query.search, 'i') },
      ];
    }

    return this.populateQuery()
      .find(filter)
      .sort({ avgRating: -1, reviewCount: -1, createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<ProviderDocument> {
    const provider = await this.populateQuery().findById(id).exec();
    if (!provider) {
      throw new NotFoundException('Provider not found');
    }
    return provider;
  }

  async findPublicById(id: string): Promise<ProviderDocument> {
    const provider = await this.populateQuery()
      .findOne({ _id: id, status: ProviderStatus.APPROVED })
      .exec();

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return provider;
  }

  async findMine(userId: string): Promise<ProviderDocument> {
    const provider = await this.populateQuery()
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();

    if (!provider) {
      throw new NotFoundException('Provider profile not found');
    }

    return provider;
  }

  async create(
    userId: string,
    dto: CreateProviderDto,
  ): Promise<ProviderDocument> {
    const existing = await this.providerModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (existing) {
      throw new ConflictException('Provider profile already exists');
    }

    const user = await this.userModel.findById(userId);
    if (!user?.phone) {
      throw new BadRequestException('Account phone number is required');
    }

    const whatsapp = user.phone.replace(/\D/g, '');

    const provider = await this.providerModel.create({
      userId: new Types.ObjectId(userId),
      categoryId: new Types.ObjectId(dto.categoryId),
      businessName: dto.businessName,
      bio: dto.bio,
      experienceYears: dto.experienceYears,
      city: dto.city,
      serviceAreas: dto.serviceAreas,
      whatsapp,
      phone: dto.phone ?? null,
      portfolioImages: dto.portfolioImages ?? [],
      status: ProviderStatus.PENDING,
    });

    await this.userModel.findByIdAndUpdate(userId, {
      role: UserRole.PROVIDER,
    });

    return this.findById(provider._id.toString());
  }

  async updateMine(
    userId: string,
    dto: UpdateProviderDto,
  ): Promise<ProviderDocument> {
    const provider = await this.providerModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!provider) {
      throw new NotFoundException('Provider profile not found');
    }

    if (provider.status === ProviderStatus.SUSPENDED) {
      throw new ForbiddenException('Suspended profiles cannot be edited');
    }

    const update: Record<string, unknown> = { ...dto };
    delete update.whatsapp;

    const user = await this.userModel.findById(userId);
    if (user?.phone) {
      update.whatsapp = user.phone.replace(/\D/g, '');
    }

    if (dto.categoryId) {
      update.categoryId = new Types.ObjectId(dto.categoryId);
    }

    if (provider.status === ProviderStatus.REJECTED) {
      update.status = ProviderStatus.PENDING;
      update.rejectionReason = null;
    }

    const updated = await this.providerModel
      .findByIdAndUpdate(provider._id, { $set: update }, { new: true })
      .exec();

    return this.findById(updated!._id.toString());
  }

  async findAllAdmin(
    status?: ProviderStatus,
    page = 1,
    limit = 10,
  ) {
    const filter: FilterQuery<ProviderDocument> = {};
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.populateQuery()
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.providerModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async approve(id: string): Promise<ProviderDocument> {
    const provider = await this.providerModel.findByIdAndUpdate(
      id,
      { $set: { status: ProviderStatus.APPROVED, rejectionReason: null } },
      { new: true },
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return this.findById(id);
  }

  async reject(id: string, reason: string): Promise<ProviderDocument> {
    const provider = await this.providerModel.findByIdAndUpdate(
      id,
      {
        $set: {
          status: ProviderStatus.REJECTED,
          rejectionReason: reason,
        },
      },
      { new: true },
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return this.findById(id);
  }

  async suspend(id: string): Promise<ProviderDocument> {
    const provider = await this.providerModel.findByIdAndUpdate(
      id,
      { $set: { status: ProviderStatus.SUSPENDED } },
      { new: true },
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    return this.findById(id);
  }

  async updateRatingStats(providerId: string): Promise<void> {
    const stats = await this.reviewModel.aggregate([
      {
        $match: {
          providerId: new Types.ObjectId(providerId),
          status: ReviewStatus.PUBLISHED,
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats[0]?.avgRating ?? 0;
    const reviewCount = stats[0]?.reviewCount ?? 0;

    await this.providerModel.findByIdAndUpdate(providerId, {
      avgRating: Math.round(avgRating * 10) / 10,
      reviewCount,
    });
  }
}
