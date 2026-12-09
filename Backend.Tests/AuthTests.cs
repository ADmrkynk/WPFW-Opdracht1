using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace Backend.Tests;

public class AuthTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public AuthTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Register_ValidRequest_CreatesUserWithGastRole()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"gast_{Guid.NewGuid()}@test.local";

        // Act
        var response = await _factory.PostWithCsrfAsync(client, "/auth/register", new
        {
            email,
            password = "Password123!"
        });

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(email, body.GetProperty("email").GetString());
        Assert.Equal("Gast", body.GetProperty("role").GetString());
    }

    [Fact]
    public async Task Register_InvalidInput_ReturnsBadRequest()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();

        // Act
        var response = await _factory.PostWithCsrfAsync(client, "/auth/register", new
        {
            email = "",
            password = ""
        });

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Login_ValidCredentials_SetsCookieAndAllowsMeEndpoint()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"login_{Guid.NewGuid()}@test.local";
        const string password = "Password123!";
        await _factory.PostWithCsrfAsync(client, "/auth/register", new { email, password });

        // Act
        var loginResponse = await _factory.PostWithCsrfAsync(client, "/auth/login", new { email, password });

        // Assert
        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        Assert.True(loginResponse.Headers.Contains("Set-Cookie"));

        var meResponse = await client.GetAsync("/auth/me");
        Assert.Equal(HttpStatusCode.OK, meResponse.StatusCode);
        var meBody = await meResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(email, meBody.GetProperty("name").GetString());
    }

    [Fact]
    public async Task Login_WrongPassword_ReturnsUnauthorized()
    {
        // Arrange
        var client = _factory.CreateClientWithCookies();

        // Act
        var response = await _factory.PostWithCsrfAsync(client, "/auth/login", new
        {
            email = "editor@test.local",
            password = "FoutWachtwoord123!"
        });

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}

