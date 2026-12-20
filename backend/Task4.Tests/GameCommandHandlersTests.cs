using Microsoft.Extensions.Caching.Memory;
using Task4.Application.Features.Game.PlayRound;
using Task4.Application.Features.Game.StartRound;
using Task4.Application.Services;
using Task4.Domain.Constants;
using Task4.Infrastructure.Crypto;
using Task4.Infrastructure.Storage;

namespace Task4.Tests;

public sealed class GameCommandHandlersTests
{
    [Fact]
    public async Task StartAndPlayRound_ValidFlow_RevealsVerifiableHmacAndConsumesRound()
    {
        using var memoryCache = new MemoryCache(new MemoryCacheOptions());
        var roundStore = new InMemoryRoundStore(memoryCache);
        var hmacService = new HmacService();
        var rulesService = new GameRulesService();

        var startHandler = new StartRoundCommandHandler(hmacService, roundStore);
        var playHandler = new PlayRoundCommandHandler(roundStore, rulesService);

        var startResult = await startHandler.Handle(
            new StartRoundCommand([" Rock ", "Paper", "Scissors"]),
            CancellationToken.None);

        Assert.False(string.IsNullOrWhiteSpace(startResult.RoundId));
        Assert.Equal(64, startResult.Hmac.Length);

        var playResult = await playHandler.Handle(
            new PlayRoundCommand(startResult.RoundId, "rock"),
            CancellationToken.None);

        Assert.Equal("Rock", playResult.UserMove);
        Assert.Equal(startResult.Hmac, playResult.Hmac);

        var recomputedHmac = hmacService.ComputeHmac(playResult.SecretKey, playResult.ComputerMove);
        Assert.Equal(playResult.Hmac, recomputedHmac);

        var replayEx = await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            playHandler.Handle(
                new PlayRoundCommand(startResult.RoundId, "Rock"),
                CancellationToken.None));

        Assert.Equal(ErrorCodes.RoundNotFound, replayEx.Message);
    }

    [Fact]
    public async Task PlayRound_MissingRoundId_ThrowsKeyNotFoundWithRoundNotFoundCode()
    {
        using var memoryCache = new MemoryCache(new MemoryCacheOptions());
        var playHandler = new PlayRoundCommandHandler(
            new InMemoryRoundStore(memoryCache),
            new GameRulesService());

        var ex = await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            playHandler.Handle(
                new PlayRoundCommand("nonexistent", "Rock"),
                CancellationToken.None));

        Assert.Equal(ErrorCodes.RoundNotFound, ex.Message);
    }
}
