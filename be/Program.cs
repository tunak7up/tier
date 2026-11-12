using be.Data;
using be.Interfaces;

// using be.Interfaces;
using be.Models;
using be.Repository;
using be.Services;

// using be.Repository;
// using be.Services;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.CodeAnalysis.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Npgsql;
using System.Security.Claims;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using be.Extensions;

var envFile = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
              == "Development"
    ? ".env.development"
    : ".env";
DotNetEnv.Env.Load(envFile);
var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (!string.IsNullOrWhiteSpace(builder.Configuration["POSTGRES_HOST"]))
{
    var connectionStringBuilder = new NpgsqlConnectionStringBuilder(connectionString)
    {
        Host = builder.Configuration["POSTGRES_HOST"]!,
        Database = builder.Configuration["POSTGRES_DB"]!,
        Username = builder.Configuration["POSTGRES_USER"]!,
        Password = builder.Configuration["POSTGRES_PASSWORD"]!
    };

    if (int.TryParse(builder.Configuration["POSTGRES_PORT"], out var postgresPort))
    {
        connectionStringBuilder.Port = postgresPort;
    }

    connectionString = connectionStringBuilder.ConnectionString;
}

// Add services to the container.
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddDbContext<ApplicationDBContext>(options =>
{
    options.UseNpgsql(connectionString);
});
builder.Services.AddControllers().AddNewtonsoftJson(option =>
{
    option.SerializerSettings.ReferenceLoopHandling = Newtonsoft.Json.ReferenceLoopHandling.Ignore;
});

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = false;
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = false;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequiredLength = 8;
}).AddEntityFrameworkStores<ApplicationDBContext>();

var google = builder.Configuration.GetSection("Authentication:Google");
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.ForwardLimit = 1;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultForbidScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultSignInScheme = "External";
    options.DefaultSignOutScheme = "External";
})
.AddCookie("External", options =>
{
    options.Cookie.Name = "tier-google-external";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;
    options.ExpireTimeSpan = TimeSpan.FromMinutes(5);
    options.SlidingExpiration = false;
})
.AddGoogle(options =>
{
    options.ClientId = google["ClientId"]!;
    options.ClientSecret = google["ClientSecret"]!;
    options.CallbackPath = "/signin-google";
    options.SignInScheme = "External";
    options.Events.OnCreatingTicket = context =>
    {
        var hasVerificationStatus = false;
        var isEmailVerified = false;
        foreach (var propertyName in new[] { "verified_email", "email_verified" })
        {
            if (!context.User.TryGetProperty(propertyName, out var value))
            {
                continue;
            }

            if (value.ValueKind == System.Text.Json.JsonValueKind.True ||
                (value.ValueKind == System.Text.Json.JsonValueKind.String &&
                 bool.TryParse(value.GetString(), out var parsedValue) &&
                 parsedValue))
            {
                isEmailVerified = true;
                hasVerificationStatus = true;
                break;
            }

            if (value.ValueKind == System.Text.Json.JsonValueKind.False ||
                (value.ValueKind == System.Text.Json.JsonValueKind.String &&
                 bool.TryParse(value.GetString(), out _)))
            {
                hasVerificationStatus = true;
            }
        }

        if (hasVerificationStatus)
        {
            context.Identity?.AddClaim(new System.Security.Claims.Claim(
                "email_verified",
                isEmailVerified ? "true" : "false"));
        }

        return Task.CompletedTask;
    };
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["JWT:Issuer"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["JWT:Audience"],
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(
            System.Text.Encoding.UTF8.GetBytes(builder.Configuration["JWT:SigningKey"]!)
        )
    };
}
);

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("post-limit", httpContext =>
    {
        // Ưu tiên userId, nếu chưa đăng nhập thì dùng IP
        var key = httpContext.User.GetCurrentUserId()
                  ?? httpContext.Connection.RemoteIpAddress?.ToString()
                  ?? "anonymous";

        return RateLimitPartition.GetFixedWindowLimiter(key, _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = 30,                    // so request toi da
            Window = TimeSpan.FromDays(1),   // trong 1 ngay
            QueueLimit = 0                      // tu choi ngay khi vuot gioi han
        });
    });

    options.OnRejected = async (context, ct) =>
    {
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
            context.HttpContext.Response.Headers.RetryAfter = ((int)retryAfter.TotalSeconds).ToString();

        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        await context.HttpContext.Response.WriteAsJsonAsync(
            new { message = "You have created too many teams today, try again tommorow." }, ct);
    };
});

//add new scope here
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<ICharacterRepo, CharacterRepo>();
builder.Services.AddScoped<ISkillRepo, SkillRepo>();
builder.Services.AddScoped<ITierListRepo, TierListRepo>();
builder.Services.AddScoped<ITierRatingRepo, TierRatingRepo>();
builder.Services.AddScoped<ITierRatingLogRepo, TierRatingLogRepo>();
builder.Services.AddScoped<IFileService, FileService>();
builder.Services.AddScoped<ITeamRepo, TeamRepo>();

builder.Services.AddSwaggerGen(option =>
{
    option.SwaggerDoc("v1", new OpenApiInfo { Title = "Demo API", Version = "v1" });
    option.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Description = "Please enter a valid token",
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        BearerFormat = "JWT",
        Scheme = "Bearer"
    });
    option.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type=ReferenceType.SecurityScheme,
                    Id="Bearer"
                }
            },
            new string[]{}
        }
    });
});

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? new[] { "https://arkrecodetier.id.vn" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();
app.UseForwardedHeaders();

//auto create admin account when start, customize here
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var db = services.GetRequiredService<ApplicationDBContext>();

    // Nếu ứng dụng chịu trách nhiệm áp dụng migration khi khởi động.
    await db.Database.MigrateAsync();

    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();

    const string adminRole = "Admin";
    if (!await roleManager.RoleExistsAsync(adminRole))
    {
        var roleResult = await roleManager.CreateAsync(new IdentityRole(adminRole));
        if (!roleResult.Succeeded)
        {
            throw new InvalidOperationException(
                $"Could not create Admin role: {string.Join(", ", roleResult.Errors.Select(e => e.Description))}");
        }
    }

    var username = Environment.GetEnvironmentVariable("ADMIN_USERNAME");
    var email = Environment.GetEnvironmentVariable("ADMIN_EMAIL");
    var password = Environment.GetEnvironmentVariable("ADMIN_PASSWORD");

    if (string.IsNullOrWhiteSpace(username) ||
        string.IsNullOrWhiteSpace(email) ||
        string.IsNullOrWhiteSpace(password))
    {
        throw new InvalidOperationException(
            "ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be configured.");
    }

    var admin = await userManager.FindByNameAsync(username);
    if (admin is null)
    {
        admin = new ApplicationUser
        {
            UserName = username,
            Email = email,
            EmailConfirmed = true
        };

        var createResult = await userManager.CreateAsync(admin, password);
        if (!createResult.Succeeded)
        {
            throw new InvalidOperationException(
                $"Could not create Admin user: {string.Join(", ", createResult.Errors.Select(e => e.Description))}");
        }
    }

    if (!await userManager.IsInRoleAsync(admin, adminRole))
    {
        var roleResult = await userManager.AddToRoleAsync(admin, adminRole);
        if (!roleResult.Succeeded)
        {
            throw new InvalidOperationException(
                $"Could not assign Admin role: {string.Join(", ", roleResult.Errors.Select(e => e.Description))}");
        }
    }
}

var uploadsPath = Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "uploads");
Directory.CreateDirectory(uploadsPath);
if (!app.Environment.IsDevelopment())
{
    app.Use(async (context, next) =>
    {
        context.Response.OnStarting(() =>
        {
            context.Response.Headers["Strict-Transport-Security"] = "max-age=31536000";
            return Task.CompletedTask;
        });
        await next();
    });
}
app.UseStaticFiles();
// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.InjectJavascript("/swagger-auto-auth.js");
    });
}
app.UseCors("Frontend");
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapControllers();

app.Run();
