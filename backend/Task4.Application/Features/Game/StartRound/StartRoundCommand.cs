using MediatR;

namespace Task4.Application.Features.Game.StartRound;

public sealed record StartRoundCommand(IReadOnlyList<string> Moves) : IRequest<StartRoundResponse>;

public sealed record StartRoundResponse(string RoundId, string Hmac);
