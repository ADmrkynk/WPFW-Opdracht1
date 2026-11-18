using System.Net;
using System.Net.Http.Json;
using Backend.DTOs;

namespace Backend.Tests;

public class BlogPostEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public BlogPostEndpointsTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task GetAllBlogposts_Public_ReturnsOk()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();

        //Act
        var response = await client.GetAsync("/api/blogposts");

        //Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var posts = await response.Content.ReadFromJsonAsync<List<BlogPostDto>>();
        Assert.NotNull(posts);

    }

    [Fact]
    public async Task GetBlogPostById_UnknownId_ReturnsNotFound()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();

        //Act
        var response = await client.GetAsync("/api/blogposts/99999");

        //Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact] 
    public async Task CreateBlogPost_Unauthenticated_ReturnsUnauthorized()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();
        var dto = new CreateBlogPostDto ("Test Blog", "Inhoud");

        //Act
        var response = await client.PostAsJsonAsync("/api/blogposts", dto);

        //Assert
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task CreateBlogPost_AsGast_ReturnsForbidden()
    {
        //Arrange
        var client = _factory.CreateClientWithCookies();
        var email = $"gast_blog_{Guid.NewGuid()}@test.local";
        const string password = "Password123!";
        await client.PostAsJsonAsync("/auth/register", new {email, password});
        await client.PostAsJsonAsync("auth/login", new {email, password});

        var dto = new CreateBlogPostDto ("Gast Blog ", "Mag niet");

        //Act
        var response = await client.PostAsJsonAsync("/api/blogposts", dto);

        //Assert
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }
}
