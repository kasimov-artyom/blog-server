import {
  Body,
  Controller,
  Post,
  Res,
  Req,
  Get
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDTO } from './dto/sign-in.dto';
import { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { AuthConfiguration } from 'src/config/configuration';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  private readonly authConfig = this.configService.get<AuthConfiguration>('auth');

  @ApiOperation({ summary: 'log in and refresh access_token', operationId: 'login' })
  @Post('login')
  async signIn(
    @Body() signInDto: SignInDTO,
    @Res() response: Response,
  ) {
    const refreshToken = await this.authService.signIn(signInDto.email, signInDto.password);
    response.cookie('refresh_token', refreshToken, {
      sameSite: 'strict',
      httpOnly: true,
      expires: new Date(Date.now() + this.authConfig.refreshTokenExpire),
      secure: true,
    });

    const accessToken = await this.authService.refreshToken(refreshToken);
    response.cookie('access_token', accessToken, {
      sameSite: 'strict',
      httpOnly: true,
      expires: new Date(Date.now() + this.authConfig.accessTokenExpire),
      secure: true,
    });

    response.status(200).json({ status: 'OK' });
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'refresh access_token', operationId: 'refresh' })
  @Get('refresh')
  async refreshToken(
    @Res() response: Response,
    @Req() request: Request,
  ) {
    const refreshToken = request.cookies.refresh_token;
    const accessToken = await this.authService.refreshToken(refreshToken);
    response.cookie('access_token', accessToken, {
      sameSite: 'strict',
      httpOnly: true,
      expires: new Date(Date.now() + this.authConfig.accessTokenExpire),
      secure: true,
    });

    response.status(200).json({ status: 'OK' });
  }
}
