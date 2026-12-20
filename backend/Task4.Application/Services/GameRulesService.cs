using Task4.Application.Interfaces;
using Task4.Domain.Constants;
using Task4.Domain.Models;

namespace Task4.Application.Services;

public sealed class GameRulesService : IGameRulesService
{
    public RoundOutcome Evaluate(IReadOnlyList<string> moves, string userMove, string computerMove)
    {
        var userIndex = FindIndex(moves, userMove);
        var computerIndex = FindIndex(moves, computerMove);

        if (userIndex < 0 || computerIndex < 0)
        {
            throw new ArgumentException(ErrorCodes.InvalidMove);
        }

        var n = moves.Count;
        var diff = (userIndex - computerIndex + n) % n;

        if (diff == 0)
        {
            return RoundOutcome.Draw;
        }

        return diff <= n / 2 ? RoundOutcome.Win : RoundOutcome.Lose;
    }

    private static int FindIndex(IReadOnlyList<string> moves, string move)
    {
        var trimmed = move.Trim();
        for (var i = 0; i < moves.Count; i++)
        {
            if (string.Equals(moves[i], trimmed, StringComparison.OrdinalIgnoreCase))
            {
                return i;
            }
        }

        return -1;
    }
}
