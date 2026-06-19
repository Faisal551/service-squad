import { Controller, Get, Param, Patch, Query, UseGuards, Body, Delete } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Roles } from '../decorators/roles.decorator';
import { UserRole, ProviderStatus, ReviewStatus } from '../common/enums';
import { RolesGuard } from '../guards/roles.guard';
import { RejectProviderDto } from '../providers/dto/provider.dto';
import { UpdateReviewStatusDto } from '../reviews/dto/review.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import { UserDocument } from '../schemas/user.schema';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Admin dashboard stats' })
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('providers')
  @ApiOperation({ summary: 'List all providers' })
  listProviders(
    @Query('status') status?: ProviderStatus,
    @Query() pagination?: PaginationQueryDto,
  ) {
    return this.adminService.listProviders(
      status,
      pagination?.page,
      pagination?.limit,
    );
  }

  @Patch('providers/:id/approve')
  @ApiOperation({ summary: 'Approve provider' })
  approveProvider(@Param('id') id: string) {
    return this.adminService.approveProvider(id);
  }

  @Patch('providers/:id/reject')
  @ApiOperation({ summary: 'Reject provider' })
  rejectProvider(@Param('id') id: string, @Body() dto: RejectProviderDto) {
    return this.adminService.rejectProvider(id, dto.reason);
  }

  @Patch('providers/:id/suspend')
  @ApiOperation({ summary: 'Suspend provider' })
  suspendProvider(@Param('id') id: string) {
    return this.adminService.suspendProvider(id);
  }

  @Get('reviews')
  @ApiOperation({ summary: 'List all reviews' })
  listReviews(@Query() pagination?: PaginationQueryDto) {
    return this.adminService.listReviews(pagination?.page, pagination?.limit);
  }

  @Patch('reviews/:id/status')
  @ApiOperation({ summary: 'Update review visibility' })
  updateReviewStatus(
    @Param('id') id: string,
    @Body() dto: UpdateReviewStatusDto,
  ) {
    return this.adminService.updateReviewStatus(id, dto.status as ReviewStatus);
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'Delete review' })
  deleteReview(@CurrentUser() user: UserDocument, @Param('id') id: string) {
    return this.adminService.deleteReview(user._id.toString(), id);
  }
}
