# WPFW - Portfolio Backend (Opdracht 4)

Backend Web API voor het persoonlijke portfolio, gebouwd met **ASP.NET Core Web API**, **Entity Framework Core (EF Core)**, **ASP.NET Core Identity**, **SQL Server** en **xUnit**.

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

