import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { IUserService } from '../user/interfaces/user.service.interface';
import { IOtpService } from '../otp/interfaces/otp.service.interface';
import { INotificationService } from '../shared/notification/interfaces/notification.service.interface';
import { IAuthService } from './interfaces/auth.service.interface';

describe('AuthService', () => {
  let authService: IAuthService;
  let userService: IUserService;
  let otpService: IOtpService;
  let jwtService: JwtService;

  const mockUser = {
    id: 'user-id-123',
    mobileNumber: '+15551234567',
    lastLoginAt: new Date(),
  };

  beforeEach(async () => {
    // Create mock implementations for all dependencies
    const mockUserService = {
      findByMobileNumber: jest.fn(),
      create: jest.fn(),
      updateLastLogin: jest.fn(),
    };

    const mockOtpService = {
      createOtp: jest.fn(),
      verifyOtp: jest.fn(),
    };

    const mockNotificationService = {
      sendOtp: jest.fn(),
    };

    const mockJwtService = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: IAuthService, useClass: AuthService },
        { provide: IUserService, useValue: mockUserService },
        { provide: IOtpService, useValue: mockOtpService },
        { provide: INotificationService, useValue: mockNotificationService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    authService = module.get<IAuthService>(IAuthService);
    userService = module.get<IUserService>(IUserService);
    otpService = module.get<IOtpService>(IOtpService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(authService).toBeDefined();
  });

  describe('verifyOtpAndLogin', () => {
    it('should login an existing user and return an access token', async () => {
      const mobileNumber = '+15551234567';
      const code = '123456';
      const token = 'fake-jwt-token';

      // Setup mock return values
      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(true);
      jest
        .spyOn(userService, 'findByMobileNumber')
        .mockResolvedValue(mockUser as any);
      jest.spyOn(jwtService, 'signAsync').mockResolvedValue(token);

      const result = await authService.verifyOtpAndLogin(mobileNumber, code);

      expect(otpService.verifyOtp).toHaveBeenCalledWith(mobileNumber, code);
      expect(userService.findByMobileNumber).toHaveBeenCalledWith(mobileNumber);
      expect(userService.create).not.toHaveBeenCalled();
      expect(userService.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: mockUser.id,
        mobileNumber: mockUser.mobileNumber,
      });
      expect(result).toEqual({ accessToken: token });
    });

    it('should register a new user and return an access token', async () => {
      const mobileNumber = '+15551234567';
      const code = '123456';
      const token = 'fake-jwt-token';

      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(true);
      // Simulate user not found
      jest.spyOn(userService, 'findByMobileNumber').mockResolvedValue(null);
      // Simulate new user creation
      jest.spyOn(userService, 'create').mockResolvedValue(mockUser as any);
      jest.spyOn(jwtService, 'signAsync').mockResolvedValue(token);

      const result = await authService.verifyOtpAndLogin(mobileNumber, code);

      expect(userService.findByMobileNumber).toHaveBeenCalledWith(mobileNumber);
      expect(userService.create).toHaveBeenCalledWith({ mobileNumber });
      expect(userService.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
      expect(result).toEqual({ accessToken: token });
    });

    it('should throw UnauthorizedException for an invalid OTP', async () => {
      const mobileNumber = '+15551234567';
      const code = 'wrong-code';

      // Simulate OTP verification failure
      jest.spyOn(otpService, 'verifyOtp').mockResolvedValue(false);

      await expect(
        authService.verifyOtpAndLogin(mobileNumber, code),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
