# API image. Build from the repository root: docker build -t mth-api .
# Every setting comes from the environment (Database__ConnectionString, TokenCrypto__Keys__1, ...).
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY MailTemplateHub.Domain/*.csproj MailTemplateHub.Domain/
COPY MailTemplateHub.Application/*.csproj MailTemplateHub.Application/
COPY MailTemplateHub.Infrastructure/*.csproj MailTemplateHub.Infrastructure/
COPY MailTemplateHub.Api/*.csproj MailTemplateHub.Api/
RUN dotnet restore MailTemplateHub.Api/MailTemplateHub.Api.csproj
COPY . .
RUN dotnet publish MailTemplateHub.Api/MailTemplateHub.Api.csproj -c Release --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "MailTemplateHub.Api.dll"]
