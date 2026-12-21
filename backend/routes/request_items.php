<?php
require_once __DIR__ . '/../services/RequestItemService.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

Flight::route('GET /request-items', function () {
    respond(fn() => [200, (new RequestItemService())->getAll()]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('GET /request-items/@id', function ($id) {
    respond(fn() => [200, (new RequestItemService())->getById((int) $id)]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('POST /request-items', function () {
    respond(function () {
        $data = body();
        assertCanAccessRequest((int) ($data['request_id'] ?? 0));
        return [201, (new RequestItemService())->create($data)];
    });
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /request-items/@id', function ($id) {
    respond(fn() => [200, (new RequestItemService())->update((int) $id, body())]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('DELETE /request-items/@id', function ($id) {
    respond(function () use ($id) {
        (new RequestItemService())->delete((int) $id);
        return [200, ['message' => 'Deleted']];
    });
})->addMiddleware(new AuthMiddleware(['admin']));