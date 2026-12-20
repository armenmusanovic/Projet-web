<?php
require_once __DIR__ . '/../services/WorkService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

Flight::route('GET /works', function () {
    respond(fn() => [200, (new WorkService())->getAll()]);
});

Flight::route('GET /works/@id', function ($id) {
    respond(fn() => [200, (new WorkService())->getById((int) $id)]);
});

Flight::route('POST /works', function () {
    respond(fn() => [201, (new WorkService())->create(body())]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('PUT /works/@id', function ($id) {
    respond(fn() => [200, (new WorkService())->update((int) $id, body())]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('DELETE /works/@id', function ($id) {
    respond(function () use ($id) {
        (new WorkService())->delete((int) $id);
        return [200, ['message' => 'Deleted']];
    });
})->addMiddleware(new AuthMiddleware(['admin']));