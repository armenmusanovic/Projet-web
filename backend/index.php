<?php
require __DIR__ . '/vendor/autoload.php';
require __DIR__ . '/routes/helpers.php';
require __DIR__ . '/middleware/RequestLogger.php';

RequestLogger::register();
ErrorHandler::register();

require __DIR__ . '/routes/auth.php';
require __DIR__ . '/routes/stone_types.php';
require __DIR__ . '/routes/works.php';
require __DIR__ . '/routes/users.php';
require __DIR__ . '/routes/reviews.php';
require __DIR__ . '/routes/requests.php';
require __DIR__ . '/routes/request_items.php';
require __DIR__ . '/routes/weather.php';
require __DIR__ . '/routes/docs.php';

Flight::route('GET /ping', function () {
    Flight::json(['status' => 'ok']);
});

Flight::start();