import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, ValidateIf } from 'class-validator';
import { IsPakistaniPhone } from '../../common/validators/is-pakistani-phone.validator';

export class SendOtpDto {
  @ApiPropertyOptional({ example: '03001234567' })
  @ValidateIf((dto) => !dto.email)
  @IsPakistaniPhone()
  phone?: string;

  @ApiPropertyOptional({ example: 'john@example.com' })
  @ValidateIf((dto) => !dto.phone)
  @IsEmail()
  email?: string;
}
