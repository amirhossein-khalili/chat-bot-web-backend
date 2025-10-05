import { Controller, Get, Inject, UseGuards, Req } from '@nestjs/common';
import { IUserService } from './interfaces/user.service.interface';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Request } from 'express';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(
    @Inject(IUserService) private readonly userService: IUserService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('me')
  async getProfile(@Req() req: Request) {
    const userId = (req.user as any).userId;
    return this.userService.findById(userId);
  }
}
