import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateUserDTO } from './dto/create-user.dto';
import { UsersService } from './users.service';
import { IdOrEmailDTO } from './dto/id-or-email.dto';
import { UpdateUserDTO } from './dto/update-user.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { plainToInstance } from 'class-transformer';
import { PrivateUserInfoDTO } from './dto/private-user-info.dto';
import { UpdatePasswordDTO } from './dto/update-password.dto';
import { User } from '@decorators/user.decorator';
import { UserEntity } from './entities/user.entity';
import { PublicUserInfoDTO } from './dto/public-user-info';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IdDTO } from '../common/dto/id.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
  ) {}

  @ApiOperation({ summary: 'create new profile', operationId: 'createProfile' })
  @Post('/')
  async create(@Body() createUserDto: CreateUserDTO) {
    const user = await this.usersService.create(createUserDto);

    return plainToInstance(PrivateUserInfoDTO, user);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'get current profile', operationId: 'getCurrentProfile' })
  @UseGuards(AuthGuard)
  @Get('/me')
  async getCurrent(@User() user: UserEntity) {
    return plainToInstance(PrivateUserInfoDTO, user);
  }

  @ApiCookieAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'edit current profile info', operationId: 'editProfile' })
  @UseGuards(AuthGuard)
  @Patch('/me')
  async edit(
    @Body() partialEntity: UpdateUserDTO,
    @User() user: UserEntity
  ) {
    await this.usersService.edit(user.id, partialEntity);
  }

  @ApiCookieAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'delete current profile', operationId: 'deleteProfile' })
  @UseGuards(AuthGuard)
  @Delete('/me')
  async delete(@User() user: UserEntity) {
    await this.usersService.delete(user.id);
  }

  @ApiCookieAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'change current profile password', operationId: 'changeProfilePassword' })
  @UseGuards(AuthGuard)
  @Patch('/me/password')
  async changePassword(
    @Body() passwordDto: UpdatePasswordDTO,
    @User() user: UserEntity
  ) {
    await this.usersService.changePassword(user.id, user.password, passwordDto);
  }

  @ApiOperation({ summary: 'get profile by id or email', operationId: 'getOneProfile' })
  @Get('/:idOrEmail')
  async getOne(@Param() { idOrEmail }: IdOrEmailDTO) {
    const user = await this.usersService.getByIdOrEmail(idOrEmail);

    return plainToInstance(PublicUserInfoDTO, user);
  }

  @ApiCookieAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'subscribe to user', operationId: 'subscribeToProfile' })
  @UseGuards(AuthGuard)
  @Post('/:id/subscribe')
  async subscribe(@User() user: UserEntity, @Param() { id }: IdDTO) {
    await this.usersService.subscribe(id, user.id);
  }

  @ApiCookieAuth()
  @HttpCode(204)
  @ApiOperation({ summary: 'unsubscribe from user', operationId: 'unsubscribeFromProfile' })
  @UseGuards(AuthGuard)
  @Post('/:id/unsubscribe')
  async unsubscribe(@User() user: UserEntity, @Param() { id }: IdDTO) {
    await this.usersService.unsubscribe(id, user.id);
  }
}
