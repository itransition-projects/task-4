using MediatR;
using Task4.Domain.Models;

namespace Task4.Application.Features.Game.PlayRound;

public sealed record PlayRoundCommand(string RoundId, string UserMove) : IRequest<PlayRoundResponse>;

public sealed record PlayRoundResponse(
    string UserMove,
    string ComputerMove,
    string SecretKey,
    string Hmac,
    RoundOutcome Outcome
);
