using Microsoft.Extensions.DependencyInjection;
using Task4.Application.Interfaces;
using Task4.Infrastructure.Crypto;
using Task4.Infrastructure.Storage;

namespace Task4.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services)
    {
        services.AddMemoryCache();
        services.AddSingleton<IHmacService, HmacService>();
        services.AddSingleton<IRoundStore, InMemoryRoundStore>();

        return services;
    }
}
