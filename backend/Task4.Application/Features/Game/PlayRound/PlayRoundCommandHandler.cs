using MediatR;
using Task4.Application.Interfaces;
using Task4.Domain.Constants;

namespace Task4.Application.Features.Game.PlayRound;

public sealed class PlayRoundCommandHandler(
    IRoundStore roundStore,
    IGameRulesService rules)
    : IRequestHandler<PlayRoundCommand, PlayRoundResponse>
{
    public Task<PlayRoundResponse> Handle(
        PlayRoundCommand request,
        CancellationToken cancellationToken)
    {
        var round = roundStore.Get(request.RoundId)
            ?? throw new KeyNotFoundException(ErrorCodes.RoundNotFound);

        var outcome = rules.Evaluate(round.Moves, request.UserMove, round.ComputerMove);
        roundStore.Remove(request.RoundId);

        var canonicalUserMove = round.Moves.First(m =>
            string.Equals(m, request.UserMove.Trim(), StringComparison.OrdinalIgnoreCase));

        var response = new PlayRoundResponse(
            canonicalUserMove,
            round.ComputerMove,
            round.SecretKey,
            round.Hmac,
            outcome);

        return Task.FromResult(response);
    }
}
