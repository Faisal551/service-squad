import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { isEmailIdentifier, isValidPakistaniPhone, normalizePhone, PAKISTANI_PHONE_ERROR } from '../common/phone.util';
import { User, UserDocument } from '../schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { OtpService } from './otp.service';
import { JwtPayload } from './strategies/jwt.strategy';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: UserDocument;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private otpService: OtpService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const hasEmail = !!registerDto.email?.trim();
    const hasPhone = !!registerDto.phone?.trim();

    if (hasEmail === hasPhone) {
      throw new BadRequestException('Provide either email or phone, not both');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    if (hasPhone) {
      const phone = normalizePhone(registerDto.phone!);

      const existingPhone = await this.userModel.findOne({ phone });
      if (existingPhone) {
        throw new ConflictException('Phone number already registered');
      }

      if (!registerDto.otp) {
        throw new BadRequestException('OTP is required for phone signup');
      }

      await this.otpService.verifyOtp('phone', registerDto.phone!, registerDto.otp);

      const user = await this.userModel.create({
        name: registerDto.name,
        phone,
        phoneVerified: true,
        password: hashedPassword,
        avatar: registerDto.avatar ?? null,
      });

      const tokens = await this.generateTokens(user);
      await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);

      return { ...tokens, user };
    }

    const email = registerDto.email!.toLowerCase();

    const existingEmail = await this.userModel.findOne({ email });
    if (existingEmail) {
      throw new ConflictException('Email already registered');
    }

    if (!registerDto.otp) {
      throw new BadRequestException('OTP is required for email signup');
    }

    await this.otpService.verifyOtp('email', registerDto.email!, registerDto.otp);

    const user = await this.userModel.create({
      name: registerDto.name,
      email,
      emailVerified: true,
      password: hashedPassword,
      avatar: registerDto.avatar ?? null,
    });

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);

    return {
      ...tokens,
      user,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const identifier = loginDto.identifier.trim();

    if (!isEmailIdentifier(identifier) && !isValidPakistaniPhone(identifier)) {
      throw new BadRequestException(PAKISTANI_PHONE_ERROR);
    }

    const query = isEmailIdentifier(identifier)
      ? { email: identifier.toLowerCase() }
      : { phone: normalizePhone(identifier) };

    const user = await this.userModel.findOne(query).select('+password');

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);

    const userWithoutPassword = await this.userModel.findById(user._id);

    return {
      ...tokens,
      user: userWithoutPassword!,
    };
  }

  async refreshTokens(user: UserDocument): Promise<AuthTokens> {
    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user._id.toString(), tokens.refreshToken);
    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { refreshToken: null });
  }

  private async generateTokens(user: UserDocument): Promise<AuthTokens> {
    const payload: JwtPayload = {
      sub: user._id.toString(),
      email: user.email ?? user.phone ?? '',
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.secret'),
        expiresIn: this.configService.get<string>('jwt.expiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: this.configService.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 12);
    await this.userModel.findByIdAndUpdate(userId, {
      refreshToken: hashedRefreshToken,
    });
  }
}
