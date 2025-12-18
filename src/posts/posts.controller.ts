import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { User } from '@decorators/user.decorator';
import { UserEntity } from 'src/users/entities/user.entity';
import { AuthGuard } from 'src/auth/auth.guard';
import { CreatePostDTO } from './dto/create-post.dto';
import { EscapeGuard } from '@decorators/escape-guard.decorator';
import { GetPostDTO } from './dto/get-post.dto';
import { PostDTO } from './dto/post.dto';
import { plainToInstance } from 'class-transformer';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetLatestPostsDTO } from './dto/get-latest-posts.dto';
import { ShortenedPostDTO } from './dto/shortened-post.dto';
import { DEFAULT_COUNT, DEFAULT_OFFSET } from 'src/common/constants/constants';
import { SearchPostsDTO } from './dto/search-posts.dto';
import { CreateCommentDTO } from './dto/create-comment.dto';
import { CommentDTO } from './dto/comment.dto';
import { GetCommentDTO } from './dto/get-comment.dto';
import { UpdateCommentDTO } from './dto/update-comment.dto';
import { CommentsService } from './comments.service';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly commentsService: CommentsService
  ) {}

  @ApiCookieAuth()
  @ApiOperation({ summary: 'create new post', operationId: 'createPost' })
  @UseGuards(AuthGuard)
  @Post('/')
  async create(@User() user: UserEntity, @Body() createPostDto: CreatePostDTO) {
    const post = await this.postsService.create(createPostDto, user.id);

    return plainToInstance(PostDTO, post);
  }

  @ApiOperation({ summary: 'get latest posts', operationId: 'getPosts' })
  @Get('/')
  async get(@Query() { count = DEFAULT_COUNT, offset = DEFAULT_OFFSET }: GetLatestPostsDTO) {
    const posts = await this.postsService.get(count, offset);

    return posts.map((post) => plainToInstance(ShortenedPostDTO, post));
  }

  @ApiOperation({ summary: 'search posts', operationId: 'searchPosts' })
  @Get('/search')
  async search(@Query() { count = DEFAULT_COUNT, offset = DEFAULT_OFFSET, title, tags }: SearchPostsDTO) {
    const posts = await this.postsService.search({ title, tags }, count, offset);

    return posts.map((post) => plainToInstance(ShortenedPostDTO, post));
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'get recommended posts', operationId: 'getRecommendedPosts' })
  @UseGuards(AuthGuard)
  @Get('/recommended')
  async getRecommended(@User() user: UserEntity) {
    const posts = await this.postsService.getRecommended(user.id);

    return posts.map((post) => plainToInstance(ShortenedPostDTO, post));
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'get deleted posts', operationId: 'getDeletedPosts' })
  @UseGuards(AuthGuard)
  @Get('/deleted')
  async getDeleted(
    @User() user: UserEntity,
    @Query() { count = DEFAULT_COUNT, offset = DEFAULT_OFFSET }: GetLatestPostsDTO
  ) {
    const posts = await this.postsService.getDeleted(user.id, count, offset);

    return posts.map((post) => plainToInstance(ShortenedPostDTO, post));
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'get drafts', operationId: 'getDrafts' })
  @UseGuards(AuthGuard)
  @Get('/drafts')
  async drafts(
    @User() user: UserEntity,
    @Query() { count = DEFAULT_COUNT, offset = DEFAULT_OFFSET }: GetLatestPostsDTO
  ) {
    const posts = await this.postsService.getDrafts(user.id, count, offset);

    return posts.map((post) => plainToInstance(ShortenedPostDTO, post));
  }

  @ApiOperation({ summary: 'get post', operationId: 'getOnePost' })
  @EscapeGuard()
  @UseGuards(AuthGuard)
  @Get('/:id')
  async getOne(@User() user: UserEntity | undefined, @Param() params: GetPostDTO) {
    const post = await this.postsService.getOne(params.id, user?.id);

    return plainToInstance(PostDTO, post);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'edit post', operationId: 'editPost' })
  @UseGuards(AuthGuard)
  @Patch('/:id')
  async edit(@User() user: UserEntity, @Param() params: GetPostDTO, @Body() updatePostDto: CreatePostDTO) {
    const post = await this.postsService.edit(params.id, updatePostDto, user.id);

    return plainToInstance(PostDTO, post);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'delete post', operationId: 'deletePost' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Delete('/:id')
  async delete(@User() user: UserEntity, @Param() params: GetPostDTO) {
    await this.postsService.delete(params.id, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'publish post', operationId: 'publishPost' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Post('/:id/publish')
  async publish(@User() user: UserEntity, @Param() params: GetPostDTO) {
    await this.postsService.publish(params.id, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'restore post', operationId: 'restorePost' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Post('/:id/restore')
  async restore(@User() user: UserEntity, @Param() params: GetPostDTO) {
    await this.postsService.restore(params.id, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'like post', operationId: 'likePost' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Post('/:id/like')
  async like(@User() user: UserEntity, @Param() params: GetPostDTO) {
    await this.postsService.like(params.id, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'unlike post', operationId: 'unlikePost' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Delete('/:id/like')
  async unlike(@User() user: UserEntity, @Param() params: GetPostDTO) {
    await this.postsService.unlike(params.id, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'create comment', operationId: 'createComment' })
  @UseGuards(AuthGuard)
  @Post('/:id/comments')
  async createComment(
    @User() user: UserEntity,
    @Param() params: GetPostDTO,
    @Body() createCommentDto: CreateCommentDTO
  ) {
    const comment = await this.commentsService.create(params.id, user.id, createCommentDto);

    return plainToInstance(CommentDTO, comment);
  }

  @ApiOperation({ summary: 'get latest comments', operationId: 'getRootComments' })
  @Get('/:id/comments')
  async getRootComments(@Query() { count = DEFAULT_COUNT, offset = DEFAULT_OFFSET }: GetLatestPostsDTO) {
    const comments = await this.commentsService.getRoot(count, offset);

    return comments.map((comment) => plainToInstance(CommentDTO, comment));
  }

  @ApiOperation({ summary: 'get comment replies', operationId: 'getReplies' })
  @Get('/:id/comments/:commentId')
  async getReplies(@Param() params: GetCommentDTO) {
    const comments = await this.commentsService.getReplies(params.id, params.commentId);

    return comments.map((comment) => plainToInstance(CommentDTO, comment));
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'reply to comment', operationId: 'replyToComment' })
  @UseGuards(AuthGuard)
  @Post('/:id/comments/:commentId')
  async replyToComment(
    @User() user: UserEntity,
    @Param() params: GetCommentDTO,
    @Body() createCommentDto: CreateCommentDTO
  ) {
    const comment = await this.commentsService.reply(params.id, params.commentId, user.id, createCommentDto);

    return plainToInstance(CommentDTO, comment);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'delete comment', operationId: 'deleteComment' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Delete('/:id/comments/:commentId')
  async deleteComment(
    @User() user: UserEntity,
    @Param() params: GetCommentDTO
  ) {
    await this.commentsService.delete(params.id, params.commentId, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'edit comment', operationId: 'editComment' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Patch('/:id/comments/:commentId')
  async editComment(
    @User() user: UserEntity,
    @Param() params: GetCommentDTO,
    @Body() updateCommentDto: UpdateCommentDTO
  ) {
    await this.commentsService.edit(params.id, params.commentId, user.id, updateCommentDto);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'like comment', operationId: 'likeComment' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Post('/:id/comments/:commentId/like')
  async likeComment(
    @User() user: UserEntity,
    @Param() params: GetCommentDTO,
  ) {
    await this.commentsService.like(params.id, params.commentId, user.id);
  }

  @ApiCookieAuth()
  @ApiOperation({ summary: 'unlike comment', operationId: 'unlikeComment' })
  @UseGuards(AuthGuard)
  @HttpCode(204)
  @Delete('/:id/comments/:commentId/like')
  async unlikeComment(
    @User() user: UserEntity,
    @Param() params: GetCommentDTO,
  ) {
    await this.commentsService.unlike(params.id, params.commentId, user.id);
  }
}
