<?php
require_once __DIR__ . '/../services/AuthService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

Flight::route('POST /auth/register', function () {
    respond(fn() => [201, (new AuthService())->register(body())]);
});

Flight::route('POST /auth/login', function () {
    respond(fn() => [200, (new AuthService())->login(body())]);
});

Flight::route('GET /auth/me', function () {
    respond(fn() => [200, (new UserService())->getById(currentUser()['id'])]);
})->addMiddleware(new AuthMiddleware());