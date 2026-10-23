FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY be.csproj ./
RUN dotnet restore
COPY . .
RUN dotnet publish be.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
RUN touch /app/.env && mkdir -p /app/wwwroot/uploads && chown -R $APP_UID:$APP_UID /app
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "be.dll"]