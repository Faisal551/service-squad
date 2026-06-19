import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProvidersService } from './providers.service';
import {
  CreateProviderDto,
  QueryProvidersDto,
  UpdateProviderDto,
} from './dto/provider.dto';
import { Public } from '../decorators/public.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { UserDocument } from '../schemas/user.schema';

@ApiTags('Providers')
@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Browse approved providers' })
  findAll(@Query() query: QueryProvidersDto) {
    return this.providersService.findAllPublic(query);
  }

  @ApiBearerAuth()
  @Get('me/profile')
  @ApiOperation({ summary: 'Get own provider profile' })
  findMine(@CurrentUser() user: UserDocument) {
    return this.providersService.findMine(user._id.toString());
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get provider details' })
  findOne(@Param('id') id: string) {
    return this.providersService.findPublicById(id);
  }

  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create provider profile' })
  create(
    @CurrentUser() user: UserDocument,
    @Body() dto: CreateProviderDto,
  ) {
    return this.providersService.create(user._id.toString(), dto);
  }

  @ApiBearerAuth()
  @Patch('me')
  @ApiOperation({ summary: 'Update own provider profile' })
  updateMine(
    @CurrentUser() user: UserDocument,
    @Body() dto: UpdateProviderDto,
  ) {
    return this.providersService.updateMine(user._id.toString(), dto);
  }
}
