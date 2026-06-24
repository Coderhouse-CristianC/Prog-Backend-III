import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly validUsername = 'admin';
  private readonly validPassword = '123456';

  login(loginDto: LoginDto) {
        // Simula un llamado a base de datos en busqueda del username
    const isValid =
      loginDto.username === this.validUsername &&
      loginDto.password === this.validPassword;
        // Simula una comparacion entre la contraseña encriptada de base de datos
        // Con la contraseña encriptada provista por el usuario

    if (!isValid) {
      throw new UnauthorizedException({ success: false });
    }

    return { success: true };
  }
}
