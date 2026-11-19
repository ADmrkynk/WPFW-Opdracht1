using Backend.Auth;
using Backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services, IConfiguration configuration)
    {
        await using var scope = services.CreateAsyncScope();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();

     //Aanmaak rollen
        string[] roles = [Roles.Gast, Roles.Editor, Roles.Admin];
        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        await SeedUserIfConfiguredAsync(userManager, configuration["Seed:EditorEmail"], configuration["Seed:EditorPassword"], Roles.Editor);
        await SeedUserIfConfiguredAsync(userManager, configuration["Seed:AdminEmail"], configuration["Seed:AdminPassword"], Roles.Admin);

        var db = scope.ServiceProvider.GetRequiredService<PortfolioDb>();
        await SeedPortfolioContentAsync(db);
    }

    private static async Task SeedPortfolioContentAsync(PortfolioDb db)
    {
        if (!await db.Projects.AnyAsync())
        {
            db.Projects.AddRange(
                new Project
                {
                    Title = "MyLibrary",
                    Category = "mobile",
                    Description = "MyLibrary is een persoonlijke boeken-app waarmee lezers via hun camera ISBN-barcodes scannen om hun boekenverzameling, leesstatussen en persoonlijke recensies moeiteloos te beheren en bij te houden.",
                    GitHubUrl = "https://github.com/ADmrkynk/WPFW-Opdracht1",
                    ImageUrl = "/images/boek.jpg",
                    CreatedDate = new DateTime(2026, 9, 22, 0, 0, 0, DateTimeKind.Utc)
                },
                new Project
                {
                    Title = "Interactive Analytics Dashboard",
                    Category = "frontend",
                    Description = "Voor dit project heb ik een interactief web-dashboard ontworpen en gebouwd waarmee kernstatistieken van een platform overzichtelijk worden gevisualiseerd. De focus lag op het helder structureren van complexe data en een moderne layout.",
                    GitHubUrl = "https://github.com/ADmrkynk/WPFW-Opdracht1",
                    ImageUrl = "/images/dashboard.jpg",
                    CreatedDate = new DateTime(2026, 9, 25, 0, 0, 0, DateTimeKind.Utc)
                },
                new Project
                {
                    Title = "Facto",
                    Category = "desktop",
                    Description = "Facto is een desktopapplicatie waarmee je eenvoudig klanten kunt beheren, gewerkte uren en tarieven kunt registreren en automatisch professionele PDF-facturen kunt genereren.",
                    GitHubUrl = "https://github.com/ADmrkynk/WPFW-Opdracht1",
                    ImageUrl = "/images/facto.jpg",
                    CreatedDate = new DateTime(2026, 9, 29, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        }

        if (!await db.BlogPosts.AnyAsync())
        {
            db.BlogPosts.AddRange(
                new BlogPost
                {
                    Title = "Mijn eerste stappen in Web Fundamentals: vallen en opstaan",
                    Content = "Het opzetten van semantische HTML lijkt simpel, totdat je merkt waarom divs vermeden moeten worden en hoe strikt de standaarden van W3C eigenlijk zijn.",
                    PublishedDate = new DateTime(2026, 9, 3, 0, 0, 0, DateTimeKind.Utc)
                },
                new BlogPost
                {
                    Title = "Waarom Git soms hoofdpijn oplevert (en waarom je het toch nodig hebt)",
                    Content = "Merge conflicts en commit messages: een korte reflectie op hoe versiebeheer met Git en GitHub mijn werk als beginnend developer overzichtelijk houdt.",
                    PublishedDate = new DateTime(2026, 9, 5, 0, 0, 0, DateTimeKind.Utc)
                },
                new BlogPost
                {
                    Title = "Van Data Engineering naar Frontend: De brug slaan",
                    Content = "Waarom het begrijpen van frontend webstandaarden ook essentieel is wanneer je uiteindelijke doel dataverwerking en visualisatie is.",
                    PublishedDate = new DateTime(2026, 9, 5, 0, 0, 0, DateTimeKind.Utc)
                }
            );
        }

        await db.SaveChangesAsync();
    }

    private static async Task SeedUserIfConfiguredAsync(
        UserManager<User> userManager,
        string? email,
        string? password,
        string role)
    {
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        var user = await userManager.FindByEmailAsync(email);
        if (user is null)
        {
            user = new User
            {
                UserName = email,
                Email = email,
                EmailConfirmed = true
            };
            var createResult = await userManager.CreateAsync(user, password);
            if (!createResult.Succeeded)
            {
                return;
            }
        }

        if (!await userManager.IsInRoleAsync(user, role))
        {
            await userManager.AddToRoleAsync(user, role);
        }
    }
}

