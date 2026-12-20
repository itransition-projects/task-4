using MediatR;
using Task4.Application.Interfaces;
using Task4.Domain.Models;

namespace Task4.Application.Features.Game.StartRound;

public sealed class StartRoundCommandHandler(
    IHmacService hmac,
    IRoundStore roundStore)
    : IRequestHandler<StartRoundCommand, StartRoundResponse>
{
    private static readonly TimeSpan RoundTtl = TimeSpan.FromMinutes(15);

    public Task<StartRoundResponse> Handle(
        StartRoundCommand request,
        CancellationToken cancellationToken)
    {
        var moves = request.Moves
            .Select(m => m.Trim())
            .ToList()
            .AsReadOnly();

        var computerMove = moves[hmac.PickRandomIndex(moves.Count)];
        var secretKey = hmac.GenerateSecretKey();
        var hmacHash = hmac.ComputeHmac(secretKey, computerMove);
        var roundId = Guid.NewGuid().ToString("N");

        var round = new GameRound(roundId, moves, computerMove, secretKey, hmacHash);
        roundStore.Save(round, RoundTtl);

        return Task.FromResult(new StartRoundResponse(roundId, hmacHash));
    }
}
