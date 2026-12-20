# AI Log

## Milestone 1

### AI tools used
I used AI models (Claude and others) in some parts of the project.
- I wrote the frontend (HTML and CSS) myself.
- I sent my frontend to AI models to fix and improve it.
- AI helped me most with JavaScript, because it is my weakest part.
- Claude also helped me with Git, GitHub and the folder structure.

### Most important prompts
1. "How do I create a GitHub repository for Milestone 1 and connect it with VS Code?"
2. "Fix and improve my JavaScript code."
3. "Is this a good folder structure and how do I test the site?"

### Cases where AI was wrong
1. **Problem:** AI gave me the command `echo. > .gitignore`. It does not work in PowerShell.
   **How I noticed:** PowerShell showed an error "term not recognized".
   **Fix:** I used `Set-Content .gitignore` instead.

2. **Problem:** The first AGENTS.md from AI was too short. It had no folder structure and no naming rules.
   **How I noticed:** I checked the project requirements and saw that parts were missing.
   **Fix:** I extended it and wrote my real project details.



## Milestone 2

### AI tools used
- Chat gpt and others: helped me design the database schema from my ERD, write `database.sql`, and write the DAO layer (`Database`, `BaseDao` and six DAO classes) and a test script.
- I tested everything myself in phpMyAdmin and in the browser (`backend/test_dao.php`).

### Most important prompts
1. "Milestone 2: create the database with at least 5 entities and the DAO layer with a BaseDao."
2. "Explain what this INSERT code in the SQL file means."
3. "Is the RequestDao file correct? It has the same size as UserDao."

### Cases where AI was wrong or gave poor results
1. **Problem:** The AI told me to paste the SQL into `database.sql`, but I created the file and the import said "0 queries executed". The file was empty because I did not paste and save the code. Later the import also failed because a comment and an INSERT were joined into one line.
   **How I noticed:** phpMyAdmin showed "0 queries executed", then a syntax error (#1064).
   **Fix:** I pasted the full SQL, put every statement in its own line, saved with Ctrl + S and imported again. 20 queries ran and all sample data was inserted.

2. **Problem:** The AI wrongly suspected that `RequestDao.php` had the wrong content because its file size was the same as `UserDao.php`.
   **How I noticed:** I checked the file with `Get-Content` and it was correct. Same size was only a coincidence.
   **Fix:** No change needed. I learned to check the content, not guess from the size.



## Milestone 3

### AI tools used
Ai helped me with FlightPHP, services, routes, OpenAPI/Swagger and the weather API. I tested everything myself in PowerShell and in the browser.

### Most important prompts
1. "Create a service for each entity, FlightPHP routes, OpenAPI docs and an external API endpoint."
2. "Composer says the zip extension is missing."
3. "The OpenAPI generator returns 500."

### Cases where AI was wrong
1. **Problem:** The AI did not warn me that Composer needs the `zip` extension.
   **How I noticed:** Composer printed "zip extension is missing".
   **Fix:** I enabled `extension=zip` in `php.ini` and ran `composer install` again.

2. **Problem:** The first `docs.php` did not load the `OpenApiInfo` class, so the generator skipped it and returned 500.
   **How I noticed:** I temporarily printed the error message: "Skipping unknown \OpenApiInfo".
   **Fix:** The route now loads all files from `backend/openapi/` and scans only that folder.

## Milestone 4: authentication, authorization, middleware, logging, connected frontend

### How AI was used
- Designed and wrote the JWT login and registration (AuthService, routes/auth.php), AuthMiddleware (401 and 403), RequestLogger, ErrorHandler and Logger, the access rules for each route, the frontend `api()` function, the router guards, and a generic admin panel for all six entities.
- I tested every part myself: PowerShell requests for 401, 403 and 200 (user and admin), log files, and a manual walkthrough in the browser (register, send a request, weather box, admin CRUD, forced 401 with a damaged token).

### Where AI was wrong
1. **Wrong expected result in a test.** AI told me that after registering two accounts the user list should show "6 or more" users. The correct number was 5 (3 sample users + 2 new). The code was fine, the expected value was wrong. I checked by counting the rows in the database.
2. **Code failed without a clear message.** The AI-written token code read `jwt_secret` from the config without checking that it exists. Registration returned a generic 500, and only `error.log` showed `Undefined array key "jwt_secret"`. The cause was a missing config value, which I added. The code should have checked and reported the missing key itself.
3. **Test accounts would not work for the reviewer.** AI first told me to create the admin by registering through the API and changing the role in phpMyAdmin. Those accounts would not exist after importing `database.sql`, because the sample users there have placeholder password hashes. I noticed this while writing the README. We added real hashes to `database.sql` instead.
4. **Wrong phpMyAdmin address and one incomplete answer.** AI suggested `localhost/phpmyadmin`, which returned 404 on my XAMPP, so I opened phpMyAdmin from the XAMPP control panel. One long answer with the frontend files was also cut off in the middle of `script.js`, so I did not get all the files at once and had to ask again (the missing files `api.js`, `admin.js` and `router.js` caused the weather box to stay on "loading").

### What I changed or checked myself
- I verified in `git status` that `config.php`, `vendor/` and the logs are not committed. That check also showed that `request_items.php` was still the old unprotected version, which I then replaced and re-tested (401 without a token).
- I regenerated the OpenWeatherMap key after it was pasted into a chat by mistake.
- I can explain: how a JWT is built and verified, why the role is read from the token and not from the request body, why `user_id` of a new request comes from the token, and why the frontend builds elements with `textContent` instead of `innerHTML`.