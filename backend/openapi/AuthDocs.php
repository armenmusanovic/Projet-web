<?php
use OpenApi\Attributes as OA;

#[OA\SecurityScheme(securityScheme: 'bearerAuth', type: 'http', scheme: 'bearer', bearerFormat: 'JWT')]
#[OA\Schema(
    schema: 'AuthRegister',
    required: ['name', 'email', 'password'],
    properties: [
        new OA\Property(property: 'name', type: 'string', maxLength: 100, example: 'Novi Korisnik'),
        new OA\Property(property: 'email', type: 'string', format: 'email', example: 'novi@test.ba'),
        new OA\Property(property: 'password', type: 'string', minLength: 6, example: 'lozinka123'),
    ]
)]
#[OA\Schema(
    schema: 'AuthLogin',
    required: ['email', 'password'],
    properties: [
        new OA\Property(property: 'email', type: 'string', format: 'email', example: 'user@klesarstvo.ba'),
        new OA\Property(property: 'password', type: 'string', example: 'Korisnik123!'),
    ]
)]
#[OA\Schema(
    schema: 'AuthResponse',
    properties: [
        new OA\Property(property: 'token', type: 'string', description: 'JWT, valid 2 hours. Send as Authorization: Bearer <token>'),
        new OA\Property(property: 'user', ref: '#/components/schemas/User'),
    ]
)]
class AuthDocs
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['Auth'],
        summary: 'Register a new user (role is always "user")',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/AuthRegister')),
        responses: [
            new OA\Response(response: 201, description: 'Account created, token returned', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Validation error (invalid email, short password, email already in use)', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function register() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['Auth'],
        summary: 'Log in and get a JWT',
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/AuthLogin')),
        responses: [
            new OA\Response(response: 200, description: 'Token and user', content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 401, description: 'Invalid email or password', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function login() {}

    #[OA\Get(
        path: '/auth/me',
        tags: ['Auth'],
        summary: 'Current user (requires a valid token)',
        security: [['bearerAuth' => []]],
        responses: [
            new OA\Response(response: 200, description: 'The logged-in user', content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function me() {}
}