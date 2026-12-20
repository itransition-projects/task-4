using Task4.Domain.Models;

namespace Task4.Application.Interfaces;

public interface IGameRulesService
{
    RoundOutcome Evaluate(IReadOnlyList<string> moves, string userMove, string computerMove);
}
