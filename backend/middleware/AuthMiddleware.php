<?php
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    private array $roles;

    // new AuthMiddleware() = samo prijavljen; new AuthMiddleware(['admin']) = samo admin
    public function __construct(array $roles = [])
    {
        $this->roles = $roles;
    }

    // Flight poziva before() prije same rute
    public function before(array $params = []): void
    {
        $user = self::authenticate();
        Flight::set('user', $user);
        if ($this->roles && !in_array($user['role'], $this->roles, true)) {
            self::deny(403, 'Forbidden: you do not have permission for this action');
        }
    }

    public static function authenticate(): array
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if ($header === '' && function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strcasecmp($name, 'Authorization') === 0) {
                    $header = $value;
                }
            }
        }
        if (!preg_match('/^Bearer\s+(.+)$/i', $header, $m)) {
            self::deny(401, 'Missing or invalid Authorization header');
        }

        try {
            $config = require __DIR__ . '/../config/config.php';
            $token = JWT::decode($m[1], new Key($config['jwt_secret'], 'HS256'));
        } catch (Throwable $e) {
            self::deny(401, 'Invalid or expired token');
        }

        return [
            'id' => (int) $token->sub,
            'role' => $token->role,
            'name' => $token->name,
            'email' => $token->email,
        ];
    }

    public static function deny(int $code, string $message): void
    {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => $message]);
        exit;
    }
}