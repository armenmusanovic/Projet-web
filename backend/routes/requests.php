<?php
require_once __DIR__ . '/../services/RequestService.php';
require_once __DIR__ . '/../dao/RequestItemDao.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

// Admin vidi sve zahtjeve, korisnik samo svoje
Flight::route('GET /requests', function () {
    respond(function () {
        $all = (new RequestService())->getAll();
        $user = currentUser();
        if ($user['role'] !== 'admin') {
            $all = array_values(array_filter($all, fn($r) => (int) $r['user_id'] === $user['id']));
        }
        return [200, $all];
    });
})->addMiddleware(new AuthMiddleware());

Flight::route('GET /requests/@id', function ($id) {
    respond(fn() => [200, assertCanAccessRequest((int) $id)]);
})->addMiddleware(new AuthMiddleware());

Flight::route('GET /requests/@id/items', function ($id) {
    respond(function () use ($id) {
        assertCanAccessRequest((int) $id);
        return [200, (new RequestItemDao())->getByRequest((int) $id)];
    });
})->addMiddleware(new AuthMiddleware());

Flight::route('POST /requests', function () {
    respond(function () {
        $data = body();
        $data['user_id'] = currentUser()['id'];
        return [201, (new RequestService())->create($data)];
    });
})->addMiddleware(new AuthMiddleware());

Flight::route('PUT /requests/@id', function ($id) {
    respond(fn() => [200, (new RequestService())->update((int) $id, body())]);
})->addMiddleware(new AuthMiddleware(['admin']));

Flight::route('DELETE /requests/@id', function ($id) {
    respond(function () use ($id) {
        (new RequestService())->delete((int) $id);
        return [200, ['message' => 'Deleted']];
    });
})->addMiddleware(new AuthMiddleware(['admin']));