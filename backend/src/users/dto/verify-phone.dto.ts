import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { IsPakistaniPhone } from '../../common/validators/is-pakistani-phone.validator';

export class VerifyPhoneDto {
  @ApiProperty({ example: '03001234567' })
  @IsPakistaniPhone()
  phone!: string;

  @ApiProperty({ example: '1234' })
  @IsString()
  @IsNotEmpty()
  @MinLength(4)
  otp!: string;
}
