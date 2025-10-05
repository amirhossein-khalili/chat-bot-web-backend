import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsPhoneNumber } from 'class-validator';

export class RequestOtpDto {
  @ApiProperty({
    example: '+989384801008',
    description: 'The mobile number of the user in E.164 format',
  })
  @IsNotEmpty()
  @IsString()
  // @IsPhoneNumber()
  mobileNumber: string;
}
