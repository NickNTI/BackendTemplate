<h2>Installation</h2>

1. Kör följande i MariaDB Command Prompt:

CREATE DATABASE BackendTemplate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'BackendTemplate'@'localhost' IDENTIFIED BY 'byt-detta-losenord';
GRANT ALL PRIVILEGES ON BackendTemplate.* TO 'BackendTemplate'@'localhost';
FLUSH PRIVILEGES;
EXIT;

3. Släng alla filer in i en mapp, öppna CMD där och kör följande kommando för att installera:

npm install

5. Kör följande kommando:

npm run dev


Obs! Får ni "Access denied" eller liknande, ändra DB_PORT=3306 i .env till DB_PORT=3307

<h2>Beskrivning av filer</h2>



<b>package.json</b>

Projektets identitet. Listar vilka paket projektet beror på (express, mariadb, helmet) och innehåller skripten npm start och npm run dev. Raden "type": "module" gör att du kan använda import/export.

<b>.env</b>

Inställningar som skiljer sig mellan miljöer: port, databasadress, användarnamn och lösenord. Genom att ha dem här slipper du hårdkoda hemligheter i koden, och du kan ha olika värden på din dator och i produktion.

<b>.gitignore</b>

Talar om för Git vilka filer som aldrig ska versionshanteras. Viktigast är .env (innehåller lösenord) och node_modules (stor mapp som kan återskapas med npm install).

<h3>Back-end (src/)</h3>


<b>src/db.js</b>

Ansvarar för all kontakt med MariaDB. Skapar en anslutningspool och exporterar den så att övriga filer kan göra databasanrop. Innehåller även initDb() som skapar tabellen första gången. Alla databasinställningar finns på ett enda ställe.

<b>src/routes/todos.js</b>

Själva API:et för uppgifter. Här finns logiken för att lista, skapa, uppdatera och ta bort, inklusive validering av indata. Filen är en router, så när du får fler resurser (t.ex. användare) lägger du dem i egna filer bredvid, så att inget blir en enda stor fil.

<b>src/app.js</b>

Sätter ihop Express-appen: säkerhetsheaders (helmet), JSON-tolkning, servering av front-end-filerna, registrering av routes samt felhantering. Den startar ingen server, vilket gör den enkel att testa med t.ex. supertest.

<b>src/server.js</b>

Startpunkten. Kopplar upp mot databasen, startar servern på en port och stänger ner allt snyggt vid Ctrl+C. Det är den här filen npm start kör. Den är medvetet liten och skild från app.js: app.js beskriver vad appen gör, server.js startar den.


<h3>Front-end (public/)</h3>

<b>public/index.html</b>

Sidans struktur: rubrik, formulär och en tom lista. Listan fylls i av JavaScript. Det är den här filen webbläsaren får när du öppnar http://localhost:3000.

<b>public/style.css</b>

Utseendet: färger, avstånd, layout och hur avklarade uppgifter ser ut (överstrukna). Hålls separat så att design kan ändras utan att röra struktur eller logik.

<b>public/app.js</b>

Front-endens logik. Hämtar uppgifter från API:et, ritar upp dem, och skickar ändringar tillbaka när du lägger till, bockar av eller tar bort något. Det är den enda filen som pratar med back-end från webbläsarens sida.

<b>Hur de samverkar</b>
Du kör npm run dev, vilket startar server.js.
server.js importerar app.js (appen) och db.js (databasen) och startar allt.
Webbläsaren hämtar index.html, som i sin tur laddar style.css och public/app.js.
public/app.js anropar /api/todos, som hanteras av routes/todos.js.
todos.js använder poolen från db.js för att läsa och skriva i MariaDB.
Allt som behöver konfigureras (port, lösenord) läses från .env.

Principen bakom uppdelningen är att varje fil har ett enda ansvar: databas, routes, appuppsättning, start, struktur, utseende och front-end-logik. Det gör att du kan ändra eller byta ut en del (t.ex. databasen) utan att behöva röra resten.
