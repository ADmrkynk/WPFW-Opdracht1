using Backend.Auth;
using Backend.Data;
using Backend.Endpoints;
using Backend.Models;
using Backend.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.HttpOverrides;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    //.NET leest deze label uit zodat hij weet dat de bezoeker veilig via HTTPS zit
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<PortfolioDb>(options => 
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogPostService, BlogPostService>();

builder.Services.AddIdentity<User, IdentityRole>()
    .AddEntityFrameworkStores<PortfolioDb>()
    .AddDefaultTokenProviders();

var securePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest
    : CookieSecurePolicy.Always;

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Portfolio.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
    options.ExpireTimeSpan = TimeSpan.FromHours(2);
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

builder.Services.AddDataProtection()
    .SetApplicationName("Portfolio")
    .PersistKeysToDbContext<PortfolioDb>();

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "Portfolio.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = securePolicy;
});

//verschil in rechten
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(Policies.CanEditPortfolio, policy =>
        policy.RequireRole(Roles.Editor, Roles.Admin));

var app = builder.Build();

using var scope = app.Services.CreateScope();

var db = scope.ServiceProvider.GetRequiredService<PortfolioDb>();
try {
    if (db.Database.IsRelational())
    {
        db.Database.Migrate();
    }
    else
    {
        db.Database.EnsureCreated();
    }
} catch (Exception ex) {
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    logger.LogError(ex, "Kon geen verbinding maken met SQL Server tijdens Migrate. Controleer de connection string in appsettings.json.");
}

await DbSeeder.SeedAsync(app.Services, app.Configuration);

if (builder.Configuration["grant-user"] is { } grantEmail)
{
    var grantRole = builder.Configuration["grant-role"];
    if (grantRole is not (Roles.Editor or Roles.Admin))
    {
        throw new InvalidOperationException("Kies Editor of Admin als --grant-role.");
    }
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
    var targetUser = await userManager.FindByEmailAsync(grantEmail)
        ?? throw new InvalidOperationException("Registreer dit account eerst via de website.");
    var roleResult = await userManager.AddToRoleAsync(targetUser, grantRole);
    if (!roleResult.Succeeded)
    {
        throw new InvalidOperationException("Rol toekennen is mislukt.");
    }
    Console.WriteLine($"Rol {grantRole} toegekend aan {grantEmail}. Log opnieuw in.");
    return;
}

// Swagger UI configureren
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseForwardedHeaders();
app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/security/csrf", (HttpContext context, IAntiforgery antiforgery) =>
{
    var tokens = antiforgery.GetAndStoreTokens(context);
    return Results.Ok(new { token = tokens.RequestToken });
});

app.MapAuthEndpoints();
app.MapProjectEndpoints();
app.MapBlogPostEndpoints();

app.Run();

//nodig om webapplicationfactory aan te kunnen roepen voor testing
public partial class Program { }