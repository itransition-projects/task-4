namespace Task4.Domain.Models;

public sealed record PlayResult(
    string UserMove,
    string ComputerMove,
    string SecretKey,
    string Hmac,
    RoundOutcome Outcome
);
