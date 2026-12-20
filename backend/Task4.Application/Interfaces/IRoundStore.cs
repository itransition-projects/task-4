using Task4.Domain.Models;

namespace Task4.Application.Interfaces;

public interface IRoundStore
{
    void Save(GameRound round, TimeSpan ttl);
    GameRound? Get(string roundId);
    void Remove(string roundId);
}
