import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly validUsername = 'admin';
  private readonly validPassword = '1234';

  constructor(private readonly jwtService: JwtService) {}

  login(dto: LoginDto) {
    const isValid =
      dto.username === this.validUsername && dto.password === this.validPassword;

    if (!isValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = { sub: 1, username: 'admin', role: 'admin' };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
