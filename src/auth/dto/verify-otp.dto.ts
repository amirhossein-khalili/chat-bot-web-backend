import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, IsPhoneNumber } from 'class-validator';

export class VerifyOtpDto {
  @ApiProperty({
    example: '+989384801008',
    description: 'The mobile number of the user in E.164 format',
  })
  @IsNotEmpty()
  @IsString()
  // @IsPhoneNumber()
  mobileNumber: string;

  @ApiProperty({
    example: '123456',
    description: 'The 6-digit OTP code',
  })
  @IsNotEmpty()
  @IsString()
  @Length(6, 6)
  code: string;
}
