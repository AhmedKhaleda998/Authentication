import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/auth/signup (POST)', () => {
    it('should create a new user with valid data', () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'Password123!',
      };

      return request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('user');
          expect(res.body).toHaveProperty('access_token');
          expect(res.body.user.email).toBe(userData.email);
          expect(res.body.user.name).toBe(userData.name);
          expect(res.body.user).not.toHaveProperty('password');
        });
    });

    it('should reject invalid email', () => {
      const userData = {
        email: 'invalid-email',
        name: 'Test User',
        password: 'Password123!',
      };

      return request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(400);
    });

    it('should reject short name', () => {
      const userData = {
        email: 'test@example.com',
        name: 'AB',
        password: 'Password123!',
      };

      return request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(400);
    });

    it('should reject weak password', () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'weak',
      };

      return request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(400);
    });
  });

  describe('/auth/signin (POST)', () => {
    it('should sign in with valid credentials', async () => {
      // First create a user
      const userData = {
        email: 'signin@example.com',
        name: 'Signin User',
        password: 'Password123!',
      };

      await request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(201);

      // Then sign in
      return request(app.getHttpServer())
        .post('/auth/signin')
        .send({
          email: userData.email,
          password: userData.password,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('user');
          expect(res.body).toHaveProperty('access_token');
          expect(res.body.user.email).toBe(userData.email);
        });
    });

    it('should reject invalid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/signin')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword',
        })
        .expect(401);
    });
  });

  describe('/auth/profile (GET)', () => {
    it('should return user profile with valid token', async () => {
      // Create user and get token
      const userData = {
        email: 'profile@example.com',
        name: 'Profile User',
        password: 'Password123!',
      };

      const signupResponse = await request(app.getHttpServer())
        .post('/auth/signup')
        .send(userData)
        .expect(201);

      const token = signupResponse.body.access_token;

      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('message', 'Welcome to the application.');
          expect(res.body).toHaveProperty('user');
          expect(res.body.user.email).toBe(userData.email);
        });
    });

    it('should reject request without token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);
    });

    it('should reject request with invalid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});