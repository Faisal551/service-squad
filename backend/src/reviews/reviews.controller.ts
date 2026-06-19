import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';
import { Public } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { UserDocument } from '../schemas/user.schema';

@ApiTags('Reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get('providers/:providerId/reviews')
  @ApiOperation({ summary: 'List reviews for a provider' })
  findByProvider(@Param('providerId') providerId: string) {
    return this.reviewsService.findByProvider(providerId);
  }

  @ApiBearerAuth()
  @Post('providers/:providerId/reviews')
  @ApiOperation({ summary: 'Create a review for a provider' })
  create(
    @CurrentUser() user: UserDocument,
    @Param('providerId') providerId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(user._id.toString(), providerId, dto);
  }

  @ApiBearerAuth()
  @Patch('reviews/:id')
  @ApiOperation({ summary: 'Update own review' })
  update(
    @CurrentUser() user: UserDocument,
    @Param('id') id: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(user._id.toString(), id, dto);
  }

  @ApiBearerAuth()
  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Delete own review' })
  remove(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.reviewsService.remove(user._id.toString(), id);
  }
}
