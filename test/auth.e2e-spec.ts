import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { MongooseModule, getConnectionToken } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection } from 'mongoose';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let mongoServer: MongoMemoryServer;
  let connection: Connection;

  beforeAll(async () => {
    // Explicitly set a compatible MongoDB version to prevent download errors on ARM64 Macs
    mongoServer = await MongoMemoryServer.create({
      binary: { version: '6.0.4' },
    });
    const mongoUri = mongoServer.getUri();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        // Override the MongooseModule to use the in-memory server
        MongooseModule.forRoot(mongoUri),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    // Correctly get the mongoose connection using the token
    connection = moduleFixture.get<Connection>(getConnectionToken());
  });

  // Clean up the database after each test
  afterEach(async () => {
    const collections = connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  });

  afterAll(async () => {
    await connection.close();
    await mongoServer.stop();
    await app.close();
  });

  describe('/auth/request-otp (POST)', () => {
    it('should request an OTP successfully', () => {
      return request(app.getHttpServer())
        .post('/auth/request-otp')
        .send({ mobileNumber: '+15551234567' })
        .expect(201)
        .expect({
          message: 'OTP sent successfully',
        });
    });

    it('should fail with a 400 for an invalid mobile number', () => {
      return request(app.getHttpServer())
        .post('/auth/request-otp')
        .send({ mobileNumber: 'not-a-number' })
        .expect(400);
    });
  });

  describe('/auth/verify-otp (POST)', () => {
    it('should register a new user and return a token', async () => {
      const mobileNumber = '+15558887777';

      // 1. Request an OTP
      await request(app.getHttpServer())
        .post('/auth/request-otp')
        .send({ mobileNumber })
        .expect(201);

      // 2. Fetch the OTP directly from our in-memory DB for the test.
      const otpCollection = connection.collection('otps');
      const otpDoc = await otpCollection.findOne({ mobileNumber });
      expect(otpDoc).toBeDefined();
      const code = otpDoc.code;

      // 3. Verify the OTP
      const response = await request(app.getHttpServer())
        .post('/auth/verify-otp')
        .send({ mobileNumber, code })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(typeof response.body.accessToken).toBe('string');

      // 4. Verify user was created in the DB
      const userCollection = connection.collection('users');
      const userDoc = await userCollection.findOne({ mobileNumber });
      expect(userDoc).toBeDefined();
      expect(userDoc.mobileNumber).toBe(mobileNumber);
    });
  });
});
