import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';

import { UserService } from '#application/service/user/user.service.js';
import { parseCreateUserBody } from '#presentation/dto/user/create-user.dto.js';
import { toUserResponse, type UserResponse } from '#presentation/dto/user/user-response.dto.js';
import { validationError } from '#presentation/filter/api-error.js';

const userIdPipe = new ParseIntPipe({ exceptionFactory: () => validationError('id 는 정수여야 합니다.') });

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async list(): Promise<UserResponse[]> {
    const users = await this.userService.list();
    return users.map(toUserResponse);
  }

  @Get(':id')
  async get(@Param('id', userIdPipe) id: number): Promise<UserResponse> {
    return toUserResponse(await this.userService.get(id));
  }

  @Post()
  async create(@Body() body: unknown): Promise<UserResponse> {
    return toUserResponse(await this.userService.create(parseCreateUserBody(body)));
  }
}
