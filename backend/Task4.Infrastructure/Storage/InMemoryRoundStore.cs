using Microsoft.Extensions.Caching.Memory;
using Task4.Application.Interfaces;
using Task4.Domain.Models;

namespace Task4.Infrastructure.Storage;

public sealed class InMemoryRoundStore(IMemoryCache cache) : IRoundStore
{
    public void Save(GameRound round, TimeSpan ttl) =>
        cache.Set(GetKey(round.RoundId), round, ttl);

    public GameRound? Get(string roundId) =>
        cache.TryGetValue(GetKey(roundId), out GameRound? round) ? round : null;

    public void Remove(string roundId) =>
        cache.Remove(GetKey(roundId));

    private static string GetKey(string roundId) => $"round:{roundId}";
}
