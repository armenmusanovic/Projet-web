<?php
require_once __DIR__ . '/../services/Exceptions.php';
require_once __DIR__ . '/../services/AuthExceptions.php';
require_once __DIR__ . '/../middleware/Logger.php';
require_once __DIR__ . '/../middleware/ErrorHandler.php';

// Izvršava akciju i pretvara izuzetke u JSON sa ispravnim status kodom
function respond(callable $action): void
{
    try {
        [$status, $data] = $action();
        Flight::json($data, $status);
    } catch (Throwable $e) {
        [$status, $data] = ErrorHandler::handle($e);
        Flight::json($data, $status);
    }
}

// Čita JSON tijelo zahtjeva
function body(): array
{
    $data = json_decode(file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

// Korisnik iz tokena (postavlja ga AuthMiddleware)
function currentUser(): ?array
{
    return Flight::get('user');
}

// Admin smije sve, obični korisnik samo svoj zahtjev
function assertCanAccessRequest(int $requestId): array
{
    require_once __DIR__ . '/../services/RequestService.php';
    $request = (new RequestService())->getById($requestId);
    $user = currentUser();
    if ($user['role'] !== 'admin' && (int) $request['user_id'] !== $user['id']) {
        throw new ForbiddenException('You do not have access to this request');
    }
    return $request;
}