import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { jwtSecret } from './jwt-secret';
import { markSeen } from './last-seen';
import { UserEntity } from './user.entity';

export interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request & { cookies?: Record<string, string> }) =>
          req?.cookies?.['access_token'] ?? null
      ]),
      secretOrKey: jwtSecret()
    });
  }

  async validate(payload: JwtPayload): Promise<UserEntity> {
    const user = await this.userRepo.findOneBy({ id: payload.sub });
    if (!user) throw new UnauthorizedException();
    // Runs before JwtAuthGuard swaps in a viewed account, so an admin's view stamps the admin.
    await markSeen(this.userRepo, user).catch((error: unknown) => {
      this.logger.warn(
        `Could not record last seen for ${user.id}: ${String(error)}`
      );
    });
    return user;
  }
}
