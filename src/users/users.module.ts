import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserEntity } from './entities/user.entity';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from 'src/auth/auth.module';
import { SubscriptionEntity } from './entities/subscription.entity';
import { TagScoreEntity } from './entities/tag-score.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      SubscriptionEntity,
      TagScoreEntity,
    ]),
    ConfigModule,
    forwardRef(() => AuthModule),
  ],
  exports: [UsersService],
  providers: [UsersService],
  controllers: [UsersController],
})

export class UsersModule {};
