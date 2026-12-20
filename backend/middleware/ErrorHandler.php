<?php
require_once __DIR__ . '/Logger.php';

class ErrorHandler
{
    public static function status(Throwable $e): int
    {
        return match (true) {
            $e instanceof ValidationException => 400,
            $e instanceof UnauthorizedException => 401,
            $e instanceof ForbiddenException => 403,
            $e instanceof NotFoundException => 404,
            $e instanceof ExternalApiException => 503,
            default => 500,
        };
    }

    // Vraća [status, tijelo]; greške 5xx idu u error.log, klijent ne vidi detalje
    public static function handle(Throwable $e): array
    {
        $status = self::status($e);
        if ($status >= 500) {
            Logger::error(get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
            $message = $status === 503 ? $e->getMessage() : 'Internal server error';
            return [$status, ['error' => $message]];
        }
        return [$status, ['error' => $e->getMessage()]];
    }

    // Hvata sve što promakne rutama i nepostojeće rute
    public static function register(): void
    {
        Flight::map('error', function (Throwable $e) {
            [$status, $data] = ErrorHandler::handle($e);
            Flight::json($data, $status);
        });
        Flight::map('notFound', function () {
            Flight::json(['error' => 'Route not found'], 404);
        });
    }
}