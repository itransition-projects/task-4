namespace Task4.Domain.Models;

public sealed record GameRound(
    string RoundId,
    IReadOnlyList<string> Moves,
    string ComputerMove,
    string SecretKey,
    string Hmac
);
