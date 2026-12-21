<?php
require_once __DIR__ . '/Logger.php';

class RequestLogger
{
    // Na kraju svakog zahtjeva upisuje: metoda, putanja, status, korisnik, trajanje
    public static function register(): void
    {
        $start = microtime(true);
        register_shutdown_function(function () use ($start) {
            $fatal = error_get_last();
            if ($fatal !== null && in_array($fatal['type'], [E_ERROR, E_PARSE, E_CORE_ERROR, E_COMPILE_ERROR], true)) {
                Logger::error('Fatal: ' . $fatal['message'] . ' in ' . $fatal['file'] . ':' . $fatal['line']);
            }
            $user = Flight::get('user');
            $who = $user ? 'user=' . $user['id'] . '(' . $user['role'] . ')' : 'guest';
            $ms = (int) round((microtime(true) - $start) * 1000);
            $path = strtok($_SERVER['REQUEST_URI'] ?? '', '?');
            Logger::info(sprintf('%s %s %d %s %dms', $_SERVER['REQUEST_METHOD'] ?? '-', $path, http_response_code(), $who, $ms));
        });
    }
}