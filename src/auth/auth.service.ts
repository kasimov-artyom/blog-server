import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { encryptPassword } from '@utils/crypto.util';
import { ConfigService } from '@nestjs/config';
import { AuthConfiguration } from 'src/config/configuration';
import { UpdateUserDTO } from 'src/users/dto/update-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private readonly authConfig = this.configService.get<AuthConfiguration>('auth');
  private readonly secretKey = this.configService.get<string>('secretKey');

  async signIn(email: string, pass: string): Promise<string> {
    try {
      const user = await this.usersService.getByIdOrEmail(email);
      const salt = this.secretKey;
      if (user.password !== encryptPassword(pass, salt)) {
        throw new UnauthorizedException();
      }

      const payload = { sub: user.id, username: user.email };
      const { refreshTokenExpire } = this.authConfig;
      const refreshToken = await this.jwtService.signAsync(payload, { expiresIn: refreshTokenExpire });

      const refreshHash = encryptPassword(refreshToken, salt);
      const partialEntity: UpdateUserDTO = { refreshHash };
      await this.usersService.edit(user.id, partialEntity);

      return refreshToken;
    } catch {
      throw new UnauthorizedException();
    }
  }

  async refreshToken(refreshToken: string): Promise<string> {
    try {
      const secret = this.authConfig.jwtSecret;
      await this.jwtService.verifyAsync(refreshToken, { secret });

      const salt = this.secretKey;
      const refreshHash = encryptPassword(refreshToken, salt);
      await this.usersService.getByRefreshHash(refreshHash);

      const payload = { sub: refreshHash };
      const { accessTokenExpire } = this.authConfig;

      return this.jwtService.sign(payload, { expiresIn: accessTokenExpire });
    } catch {
      throw new UnauthorizedException();
    }
  }
}
