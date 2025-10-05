import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { Otp, OtpSchema } from './schemas/otp.schema';
import { OtpService } from './otp.service';
import { OtpRepository } from './otp.repository';
import { IOtpService } from './interfaces/otp.service.interface';
import { IOtpRepository } from './interfaces/otp.repository.interface';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Otp.name, schema: OtpSchema }]),
    ConfigModule,
  ],
  providers: [
    {
      provide: IOtpService,
      useClass: OtpService,
    },
    {
      provide: IOtpRepository,
      useClass: OtpRepository,
    },
  ],
  exports: [IOtpService],
})
export class OtpModule {}
