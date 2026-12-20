<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/AuthExceptions.php';
require_once __DIR__ . '/../dao/UserDao.php';

use Firebase\JWT\JWT;

class AuthService
{
    private UserDao $users;
    private UserService $userService;

    public function __construct()
    {
        $this->users = new UserDao();
        $this->userService = new UserService();
    }

    // Registracija uvijek pravi običnog korisnika, uloga iz zahtjeva se ignoriše
    public function register(array $data): array
    {
        $data['role'] = 'user';
        $user = $this->userService->create($data);
        return ['token' => $this->issueToken($user), 'user' => $user];
    }

    public function login(array $data): array
    {
        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');
        $user = $email !== '' ? $this->users->getByEmail($email) : null;

        // Ista poruka za oba slučaja, da se ne otkriva koji emailovi postoje
        if ($user === null || !password_verify($password, $user['password_hash'])) {
            throw new UnauthorizedException('Invalid email or password');
        }
        unset($user['password_hash']);
        return ['token' => $this->issueToken($user), 'user' => $user];
    }

    private function issueToken(array $user): string
    {
        $config = require __DIR__ . '/../config/config.php';
        $now = time();
        return JWT::encode([
            'iat' => $now,
            'exp' => $now + 7200,
            'sub' => (int) $user['id'],
            'role' => $user['role'],
            'name' => $user['name'],
            'email' => $user['email'],
        ], $config['jwt_secret'], 'HS256');
    }
}