using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using Task4.Application.Behaviors;
using Task4.Application.Interfaces;
using Task4.Application.Services;

namespace Task4.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(assembly);
            cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
        });

        services.AddValidatorsFromAssembly(assembly);
        services.AddSingleton<IGameRulesService, GameRulesService>();

        return services;
    }
}
