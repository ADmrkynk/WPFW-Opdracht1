# WPFW - Portfolio Fullstack (Opdracht 4, 5 & 6)

Fullstack portfolio-applicatie bestaande uit een **React + Vite** frontend (`Frontend/`), een beveiligde **ASP.NET Core Web API** (`Backend/`) met **EF Core**, **ASP.NET Core Identity** en **SQL Server**, en een **xUnit**-testproject (`Backend.Tests/`).

---

## Technologieën & Versies

* **.NET Versie:** .NET 10.0 (C# 13)
* **Framework:** ASP.NET Core Web API (Minimal API)
* **Authenticatie & Autorisatie:** ASP.NET Core Identity (cookie-authenticatie & RBAC policies)
* **ORM:** Entity Framework Core 10 (`Microsoft.EntityFrameworkCore.SqlServer`)
* **Testen:** xUnit + `WebApplicationFactory<Program>` + EF Core InMemory (`Backend.Tests`)
* **Documentatie & Testing:** Swagger UI (`Swashbuckle.AspNetCore`)
* **Database:** Microsoft SQL Server

---

## Gekozen API-Stijl & Codestructuur

Voor deze opdracht is gekozen voor de **Minimal API** stijl, gecombineerd met een duidelijke **gelaagde architectuur (Separation of Concerns)**.

### Structuur van de solution (`Portfolio.sln`)

```text
├── Backend/
│   ├── Auth/
│   │   └── Policies.cs           # Constanten voor rollen (Gast, Editor, Admin) en policy
│   ├── Data/
│   │   ├── PortfolioDb.cs        # IdentityDbContext<User> met Projects, BlogPosts en Identity-tabellen
│   │   └── DbSeeder.cs           # Seedt rollen en (optioneel via user-secrets) lokale testaccounts
│   ├── DTOs/
│   │   ├── AuthDtos.cs           # RegisterRequest & LoginRequest
│   │   ├── ProjectDtos.cs        # Invoer- (Create/Update) en Uitvoer-DTO's voor Projects
│   │   └── BlogPostDtos.cs       # Invoer- (Create/Update) en Uitvoer-DTO's voor BlogPosts
│   ├── Endpoints/
│   │   ├── AuthEndpoints.cs      # /auth/register, /auth/login, /auth/logout, /auth/me
│   │   ├── ProjectEndpoints.cs   # /api/projects (GET publiek; POST/PUT/DELETE met policy)
│   │   └── BlogPostEndpoints.cs  # /api/blogposts (GET publiek; POST/PUT/DELETE met policy)
│   ├── Migrations/               # EF Core migraties inclusief ASP.NET Core Identity-tabellen
│   ├── Models/
│   │   ├── User.cs               # IdentityUser-extensie voor gebruikersaccounts
│   │   ├── Project.cs            # EF Core database entiteit voor Projecten
│   │   └── BlogPost.cs           # EF Core database entiteit voor Blogberichten
│   ├── Services/
│   │   ├── IProjectService.cs & ProjectService.cs       # Bedrijfslogica en DTO-mapping
│   │   └── IBlogPostService.cs & BlogPostService.cs    # Bedrijfslogica en DTO-mapping
│   ├── appsettings.json          # Configuratie inclusief ConnectionString
│   └── Program.cs                # DI, Identity, Cookie-config, Policies, Middleware en startup
└── Backend.Tests/
    ├── CustomWebApplicationFactory.cs  # Geïsoleerde InMemory testserver & test-seeders
    ├── AuthTests.cs                    # HTTP-integratietesten voor registratie, login en /auth/me
    ├── ProjectEndpointsTests.cs        # HTTP-integratietesten voor alle 5 Project-CRUD-routes
    └── BlogPostEndpointsTests.cs       # HTTP-integratietesten voor alle 5 BlogPost-CRUD-routes
```

### Verantwoordelijkheden per laag
1. **Endpoints (`Endpoints/`):** Behandelt inkomende HTTP-verzoeken, routeert naar de service, en retourneert passende statuscodes (`TypedResults.Ok`, `CreatedAtRoute`, `NotFound`, `NoContent`). Bevat géén databasecode.
2. **Services (`Services/`):** Bevat de applicatielogica en de omzetting tussen entiteiten en DTO's.
3. **Data (`Data/` & `Models/`):** Beheert de communicatie met SQL Server via `PortfolioDb`. Entiteiten worden nooit rechtstreeks aan de client getoond.
4. **DTO's (`DTOs/`):** Garandeert dat clients bij POST geen eigen Id kunnen forceren en dat interne velden afgeschermd blijven.

---

## SQL Server Configuratie & Database Initialisatie

### 1. Connection String
De connection string staat geconfigureerd in `Backend/appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=PortfolioDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True"
}
```

* **Windows (LocalDB):** De bovenstaande standaard connection string werkt direct met SQL Server LocalDB.
* **macOS / Linux (via Docker):** Start een SQL Server container:
  ```bash
  docker run -e "ACCEPT_EULA=Y" -e "MSSQL_SA_PASSWORD=YourStrong@Passw0rd" -p 1433:1433 --name sqlserver -d mcr.microsoft.com/mssql/server:2022-latest
  ```
  En pas `DefaultConnection` aan naar:
  ```json
  "DefaultConnection": "Server=localhost,1433;Database=PortfolioDb;User Id=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=True"
  ```

### 2. Identity-migraties toepassen
De database wordt bijgewerkt met **EF Core Migrations** (zodat zowel `Projects`/`BlogPosts` als de `AspNet...`-tabellen van Identity worden aangemaakt):

1. Ga naar de `Backend`-map:
   ```bash
   cd Backend
   ```
2. Pas de migraties toe op SQL Server:
   ```bash
   dotnet ef database update
   ```
   *(Bij het starten van de API roept `Program.cs` op relationele databases ook automatisch `db.Database.Migrate()` aan.)*

---

## Authenticatie, Rollen & Lokale Testgebruikers

De API gebruikt **ASP.NET Core Identity** met cookie-authenticatie en drie rollen: `Gast`, `Editor` en `Admin`.

* **Gewone gebruiker (`Gast`):** Registreer via `POST /auth/register` (of via Swagger). Elke nieuw geregistreerde gebruiker krijgt automatisch alleen de rol `Gast`.
* **Editor & Admin lokaal beschikbaar maken:** `DbSeeder` maakt bij het opstarten altijd de rollen `Gast`, `Editor` en `Admin` aan. Om lokaal een `Editor`- en `Admin`-account te seeden zonder wachtwoorden in de repository op te slaan, stel je in `Backend/` eenmalig **User Secrets** in:
  ```bash
  cd Backend
  dotnet user-secrets set "Seed:EditorEmail" "editor@portfolio.test"
  dotnet user-secrets set "Seed:EditorPassword" "<kies-lokaal-wachtwoord>"
  dotnet user-secrets set "Seed:AdminEmail" "admin@portfolio.test"
  dotnet user-secrets set "Seed:AdminPassword" "<kies-lokaal-wachtwoord>"
  ```
  Start daarna de API met `dotnet run`; de seeder maakt deze accounts automatisch aan en koppelt de bijbehorende rollen.
* **Let op:** Omdat rollen in de authenticatiecookie staan, moet een gebruiker na een rolwijziging opnieuw inloggen via `POST /auth/login`.

---

##  Applicatie Starten

1. Navigeer naar de `Backend` map:
   ```bash
   cd Backend
   ```
2. Start de Web API:
   ```bash
   dotnet run
   ```
3. Open je browser en ga naar de interactieve Swagger UI:
   ```text
   http://localhost:5009/swagger
   ```
   *(of https://localhost:7107/swagger)*

---

## Testen uitvoeren (`dotnet test`)

De solution bevat een afzonderlijk xUnit-project (`Backend.Tests`) dat via `WebApplicationFactory<Program>` en een geïsoleerde EF Core InMemory-database alle tien CRUD-routes en `/auth/register` + `/auth/login` via HTTP test.

Voer vanuit de hoofdmap van de repository uit:
```bash
dotnet test
```

---

## Frontend starten & Lokale Koppeling (Opdracht 5)

De React-frontend staat in `Frontend/` en is gebouwd met **Vite** en **React Router** (`react-router-dom`).

### 1. Lokaal opstarten (Frontend + API + SQL Server)
1. Start **SQL Server** (bijv. via Docker: `docker start sqlserver`).
2. Start de **Backend API** in een eerste terminal:
   ```bash
   cd Backend
   dotnet run
   ```
   De API luistert op `http://localhost:5009`. Bij opstarten worden EF Core-migraties toegepast en seedt `DbSeeder` de rollen (`Gast`, `Editor`, `Admin`), eventuele lokale testaccounts uit `user-secrets`, en initiële portfolio-projecten en blogposts.
3. Start de **React Frontend** in een tweede terminal:
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```
   Open de applicatie op `http://localhost:5173/`.

### 2. Hoe Frontend, API en Database lokaal samenwerken
* Alle `fetch`-aanroepen staan gescheiden van de React-componenten in `Frontend/src/api/` (`client.js`, `authApi.js`, `projectsApi.js`, `blogPostsApi.js`) en sturen `credentials: 'include'` mee.
* In `Frontend/vite.config.js` is een **Vite-proxy** ingesteld die verzoeken naar `/api/*` en `/auth/*` doorstuurt naar `http://localhost:5009`. Hierdoor delen frontend en backend lokaal hetzelfde origin (`localhost:5173`), zodat Identity-cookies zonder CORS-conflicten werken.
* Na een paginaverversing (`F5`) vraagt `AuthContext` via `GET /auth/me` aan de API of de gebruiker nog is ingelogd en welke rol (`Gast`, `Editor`, `Admin`) die heeft. Wachtwoorden of tokens worden nooit in `localStorage` of frontendcode opgeslagen.
* Detailpagina's (`/projects/:id`, `/blogposts/:id`) gebruiken een `AbortController` in `useEffect` om oude verzoeken af te breken als de bezoeker snel tussen items wisselt.

### 3. Aandachtspunten voor Cookie- en CSRF-instellingen bij Deployment
Wanneer frontend en API later op aparte domeinen/subdomeinen worden gedeployed (zonder lokale Vite-proxy), zijn de volgende beveiligingsinstellingen nodig:
* **HTTPS & `Secure` cookies:** Stel `Cookie.SecurePolicy = CookieSecurePolicy.Always` in en houd `HttpOnly = true` aan zodat JavaScript (XSS) de authenticatiecookie niet kan uitlezen.
* **Cross-site cookies (`SameSite` & CORS):** Als frontend en API op verschillende origins draaien, moet in `Program.cs` expliciet CORS worden geconfigureerd (`WithOrigins("https://jouw-frontend-domein").AllowCredentials()`) en moet `Cookie.SameSite = SameSiteMode.None` (samen met `Secure`) worden gebruikt. Nog veiliger is frontend en API onder hetzelfde domein achter een reverse proxy te hosten met `SameSite = SameSiteMode.Lax` of `Strict`.
* **CSRF-beveiliging:** Omdat browsers cookies automatisch meesturen bij cross-site requests, moeten schrijfacties (`POST`, `PUT`, `DELETE`) in productie beschermd worden tegen CSRF — bijvoorbeeld met ASP.NET Core Antiforgery-tokens (`X-CSRF-TOKEN` header + antiforgery-cookie) of `SameSite=Strict`/`Lax` achter hetzelfde domein.

---

## Beschikbare API Endpoints

### Authenticatie (`/auth`)
* `POST /auth/register` - Publieke registratie (kent altijd de rol `Gast` toe, retourneert `201 Created` of `400 Bad Request`)
* `POST /auth/login` - Inloggen met e-mail en wachtwoord (geeft een authenticatiecookie terug, `200 OK` of `401 Unauthorized`)
* `POST /auth/logout` - Uitloggen (`[Authorize]`, retourneert `200 OK`)
* `GET /auth/me` - Geeft naam en rollen van de ingelogde gebruiker terug (`[Authorize]`, retourneert `200 OK` of `401 Unauthorized`)

### Projecten (`/api/projects`)
* `GET /api/projects` - **Publiek:** Haal alle projecten op (`200 OK`)
* `GET /api/projects/{id}` - **Publiek:** Haal één project op via ID (`200 OK` of `404 Not Found`)
* `POST /api/projects` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Nieuw project aanmaken (`201 Created`, `401 Unauthorized` of `403 Forbidden`)
* `PUT /api/projects/{id}` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Bestaand project wijzigen (`204 NoContent`, `404 Not Found`, `401` of `403`)
* `DELETE /api/projects/{id}` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Project verwijderen (`204 NoContent`, `404 Not Found`, `401` of `403`)

### Blogposts (`/api/blogposts`)
* `GET /api/blogposts` - **Publiek:** Haal alle blogposts op (`200 OK`)
* `GET /api/blogposts/{id}` - **Publiek:** Haal één blogpost op via ID (`200 OK` of `404 Not Found`)
* `POST /api/blogposts` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Nieuw blogbericht aanmaken (`201 Created`, `401 Unauthorized` of `403 Forbidden`)
* `PUT /api/blogposts/{id}` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Bestaand blogbericht wijzigen (`204 NoContent`, `404 Not Found`, `401` of `403`)
* `DELETE /api/blogposts/{id}` - **Alleen `Editor` of `Admin` (`CanEditPortfolio`):** Blogbericht verwijderen (`204 NoContent`, `404 Not Found`, `401` of `403`)

---

## Opdracht 6: Docker Compose, CI/CD & Azure Deployment

### 1. Lokaal draaien met Docker Compose
De volledige stack (`db`, `api`, `web`) is te starten via `compose.yaml`:
1. Kopieer `.env.example` naar `.env` en vul `MSSQL_SA_PASSWORD` in (`.env` staat in `.gitignore` en wordt nooit gecommit).
2. Start de containers:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://localhost:8080`. Nginx (`Frontend/nginx/default.conf.template`) serveert de React-build en proxy't `/api/*` en `/auth/*` naar de interne API-container (`http://api:8080`). Alle andere paden vallen terug op `index.html` zodat React-routes bij verversen (`F5`) blijven werken.
4. De SQL Server-data staat op een **named volume** (`portfolio-data:/var/opt/mssql`), zodat gegevens bewaard blijven bij `docker compose up -d --force-recreate`.

### 2. Productiebeveiliging & Rollenbeheer
* **Data Protection Keys:** Sleutels worden via `Microsoft.AspNetCore.DataProtection.EntityFrameworkCore` opgeslagen in de `DataProtectionKeys`-tabel van `PortfolioDb`, zodat sessiecookies geldig blijven na herstarts/nieuwe revisies.
* **Cookies & ForwardedHeaders:** `Portfolio.Session` gebruikt `HttpOnly = true`, `SameSite = Lax` en in productie `CookieSecurePolicy.Always`. `UseForwardedHeaders()` verwerkt `X-Forwarded-Proto` achter de Azure Container Apps proxy.
* **CSRF-bescherming:** Schrijfverzoeken (`POST`, `PUT`, `PATCH`, `DELETE`) op `/auth`, `/api/projects` en `/api/blogposts` vereisen een geldig `X-CSRF-TOKEN` (opgehaald via `GET /api/security/csrf`) dat wordt gevalideerd door `CsrfEndpointFilter`.
* **Rol toekennen via CLI:** Registreer een gebruiker via de website en ken daarna een rol toe:
  ```bash
  # Lokaal (Docker Compose)
  docker compose exec api dotnet Backend.dll --grant-user jouw@email.nl --grant-role Admin

  # Live (Azure Container Apps)
  az containerapp exec --name ca-portfolio-api --resource-group rg-portfolio-prod --command "dotnet Backend.dll --grant-user jouw@email.nl --grant-role Admin"
  ```

### 3. CI/CD Pipeline & Azure Deployment
* **Workflow (`.github/workflows/ci-cd.yml`):**
  1. `verify`: Draait alle 35 xUnit-integratietests (`dotnet test`) en bouwt de React-frontend (`npm run build`). Bij een fout worden `publish` en `deploy` geblokkeerd.
  2. `publish`: Bouwt en pusht de 2 applicatie-images (`portfolio-api` en `portfolio-web`; `Backend.Tests` wordt niet gedeployed) naar Azure Container Registry via OIDC (`azure/login@v2`).
  3. `deploy`: Bouwt een EF Core migration bundle (`./efbundle`), past migraties toe op Azure SQL Database (`PortfolioDb`, met een tijdelijke runner-firewallregel die na afloop weer wordt verwijderd) en werkt beide Azure Container Apps bij (`ca-portfolio-api` met `internal` ingress en `ca-portfolio-web` met `external` ingress).
* **Live URL:** `https://ca-portfolio-web.lemonsea-e1466378.northeurope.azurecontainerapps.io`