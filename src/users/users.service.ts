import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, FindOptionsWhere, Repository, UpdateResult } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { CreateUserDTO } from './dto/create-user.dto';
import { isUUID } from 'class-validator';
import { encryptPassword } from '@utils/crypto.util';
import { ConfigService } from '@nestjs/config';
import { UpdateUserDTO } from './dto/update-user.dto';
import { UpdatePasswordDTO } from './dto/update-password.dto';
import { SubscriptionEntity } from './entities/subscription.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionsRepository: Repository<SubscriptionEntity>,
    private readonly configService: ConfigService,
  ) {}

  private readonly secretKey = this.configService.get<string>('secretKey');

  async create(createUserDto: CreateUserDTO): Promise<UserEntity> {
    if (createUserDto.password !== createUserDto.confirmPassword) {
      throw new BadRequestException('Passwords don\'t match');
    }
    const usersExists = await this.getByIdOrEmail(createUserDto.email, false);
    if (usersExists) {
      throw new BadRequestException('A user with this email already exists');
    }
    createUserDto.password = encryptPassword(createUserDto.password, this.secretKey);

    return this.usersRepository.save(createUserDto);
  }

  async edit(id: string, partialEntity: UpdateUserDTO): Promise<UpdateResult> {
    return this.usersRepository.update({ id }, partialEntity);
  }

  async delete(id: string): Promise<DeleteResult> {
    return this.usersRepository.delete({ id });
  }

  async changePassword(
    id: string,
    currentPassword: string,
    updatePasswordDto: UpdatePasswordDTO
  ): Promise<UpdateResult> {
    if (updatePasswordDto.newPassword !== updatePasswordDto.confirmPassword) {
      throw new BadRequestException('Passwords don\'t match');
    }
    const hash = encryptPassword(updatePasswordDto.oldPassword, this.secretKey);
    if (hash !== currentPassword) {
      throw new BadRequestException('Invalid password');
    }

    const newHash = encryptPassword(updatePasswordDto.newPassword, this.secretKey);

    return this.usersRepository.update({ id }, { password: newHash, refreshHash: null });
  }

  async getByIdOrEmail(idOrEmail: string, throwError: boolean = true): Promise<UserEntity> {
    const condition: FindOptionsWhere<UserEntity> = isUUID(idOrEmail) ? { id: idOrEmail } : { email: idOrEmail };
    const user = await this.usersRepository.findOneBy(condition);

    if (!user) {
      if (throwError) {
        throw new NotFoundException(`User not found`);
      } else {
        return null;
      }
    }

    return user;
  }

  async subscribe(authorId: string, userId: string): Promise<void> {
    if (authorId === userId) {
      throw new BadRequestException('You can\'t subscribe to yourself');
    }

    const user = await this.usersRepository.findOne({
      where: {
        id: authorId,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User not found`);
    }

    await this.subscriptionsRepository.save({ authorId, userId });
  }

  async unsubscribe(authorId: string, userId: string): Promise<void> {
    await this.subscriptionsRepository.delete({ authorId, userId });
  }

  async getByRefreshHash(refreshHash: string): Promise<UserEntity> {
    const user = await this.usersRepository.findOneBy({ refreshHash });

    if (!user) {
      throw new NotFoundException(`User not found`);
    }

    return user;
  }

  async checkIds(ids: string[]): Promise<string[]> {
    const users = await this.usersRepository
      .createQueryBuilder('user')
      .select('json_agg(id)')
      .where('user.id IN (:...ids)', { ids })
      .execute();

    return ids.filter((id) => !users[0].json_agg?.includes(id));
  }
}
