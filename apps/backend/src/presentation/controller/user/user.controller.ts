import { Body, ConflictException, Controller, Get, NotFoundException, Param, ParseIntPipe, Post } from '@nestjs/common';

import { UserService } from '#application/service/user/user.service.js';
import { UserEmailTakenError } from '#domain/entity/user/user-email-taken.error.js';
import { UserNotFoundError } from '#domain/entity/user/user-not-found.error.js';
import { parseCreateUserBody } from '#presentation/dto/user/create-user.dto.js';
import { toUserResponse, type UserResponse } from '#presentation/dto/user/user-response.dto.js';

function toHttpError(error: unknown): unknown {
  if (error instanceof UserNotFoundError) {
    return new NotFoundException(error.message);
  }
  if (error instanceof UserEmailTakenError) {
    return new ConflictException(error.message);
  }
  return error;
}

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async list(): Promise<UserResponse[]> {
    const users = await this.userService.list();
    return users.map(toUserResponse);
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<UserResponse> {
    try {
      return toUserResponse(await this.userService.get(id));
    } catch (error) {
      throw toHttpError(error);
    }
  }

  @Post()
  async create(@Body() body: unknown): Promise<UserResponse> {
    try {
      return toUserResponse(await this.userService.create(parseCreateUserBody(body)));
    } catch (error) {
      throw toHttpError(error);
    }
  }
}
