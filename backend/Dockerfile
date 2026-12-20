FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY Task4.slnx ./
COPY Task4.Domain/Task4.Domain.csproj Task4.Domain/
COPY Task4.Application/Task4.Application.csproj Task4.Application/
COPY Task4.Infrastructure/Task4.Infrastructure.csproj Task4.Infrastructure/
COPY Task4.Api/Task4.Api.csproj Task4.Api/

RUN dotnet restore Task4.Api/Task4.Api.csproj

COPY Task4.Domain/ Task4.Domain/
COPY Task4.Application/ Task4.Application/
COPY Task4.Infrastructure/ Task4.Infrastructure/
COPY Task4.Api/ Task4.Api/

RUN dotnet publish Task4.Api/Task4.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080 \
    ASPNETCORE_ENVIRONMENT=Production

COPY --from=build /app/publish ./

EXPOSE 8080

ENTRYPOINT ["dotnet", "Task4.Api.dll"]
