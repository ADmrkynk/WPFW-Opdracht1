using System.Net.Http.Json;
using Backend.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Backend.Tests;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _dbName = $"PortfolioTestDb_{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("Seed:EditorEmail", "editor@test.local");
        builder.UseSetting("Seed:EditorPassword", "Editor123!");
        builder.UseSetting("Seed:AdminEmail", "admin@test.local");
        builder.UseSetting("Seed:AdminPassword", "Admin123!");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDb>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDb>>();

            services.AddDbContext<PortfolioDb>(options =>
            {
                options.UseInMemoryDatabase(_dbName);
            });
        });
    }

    public HttpClient CreateClientWithCookies()
    {
        return CreateClient(new WebApplicationFactoryClientOptions
        {
            HandleCookies = true,
            AllowAutoRedirect = false
        });
    }

    public async Task<string> GetCsrfTokenAsync(HttpClient client)
    {
        var response = await client.GetAsync("/api/security/csrf");
        response.EnsureSuccessStatusCode();
        var payload = await response.Content.ReadFromJsonAsync<CsrfTokenResponse>();
        return payload!.Token;
    }

    public async Task<HttpResponseMessage> SendWithCsrfAsync(HttpClient client, HttpRequestMessage request)
    {
        var token = await GetCsrfTokenAsync(client);
        request.Headers.Add("X-CSRF-TOKEN", token);
        return await client.SendAsync(request);
    }

    public Task<HttpResponseMessage> PostWithCsrfAsync<T>(HttpClient client, string url, T body)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, url)
        {
            Content = JsonContent.Create(body)
        };
        return SendWithCsrfAsync(client, request);
    }

    public Task<HttpResponseMessage> PutWithCsrfAsync<T>(HttpClient client, string url, T body)
    {
        var request = new HttpRequestMessage(HttpMethod.Put, url)
        {
            Content = JsonContent.Create(body)
        };
        return SendWithCsrfAsync(client, request);
    }

    public Task<HttpResponseMessage> DeleteWithCsrfAsync(HttpClient client, string url)
    {
        var request = new HttpRequestMessage(HttpMethod.Delete, url);
        return SendWithCsrfAsync(client, request);
    }

    public async Task<HttpClient> CreateAuthenticatedClientAsync(string email, string password)
    {
        var client = CreateClientWithCookies();
        var response = await PostWithCsrfAsync(client, "/auth/login", new { email, password });
        response.EnsureSuccessStatusCode();
        return client;
    }

    private sealed record CsrfTokenResponse(string Token);
}

