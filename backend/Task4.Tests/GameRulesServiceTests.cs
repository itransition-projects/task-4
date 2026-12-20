using Task4.Application.Services;
using Task4.Domain.Constants;
using Task4.Domain.Models;

namespace Task4.Tests;

public sealed class GameRulesServiceTests
{
    private readonly GameRulesService _sut = new();
    private static readonly string[] RpsMoves = ["Rock", "Paper", "Scissors"];
    private static readonly string[] FiveMoves = ["A", "B", "C", "D", "E"];

    [Theory]
    [InlineData("Rock", "Rock", RoundOutcome.Draw)]
    [InlineData("Paper", "Rock", RoundOutcome.Win)]
    [InlineData("Scissors", "Paper", RoundOutcome.Win)]
    [InlineData("Rock", "Scissors", RoundOutcome.Win)]
    [InlineData("Rock", "Paper", RoundOutcome.Lose)]
    [InlineData("Paper", "Scissors", RoundOutcome.Lose)]
    [InlineData("Scissors", "Rock", RoundOutcome.Lose)]
    [InlineData("  paper ", "ROCK", RoundOutcome.Win)]
    public void Evaluate_ThreeMoves_ReturnsExpectedOutcome(
        string userMove,
        string computerMove,
        RoundOutcome expected)
    {
        var outcome = _sut.Evaluate(RpsMoves, userMove, computerMove);

        Assert.Equal(expected, outcome);
    }

    [Theory]
    [InlineData("C", "B", RoundOutcome.Win)]
    [InlineData("C", "A", RoundOutcome.Win)]
    [InlineData("C", "D", RoundOutcome.Lose)]
    [InlineData("C", "E", RoundOutcome.Lose)]
    [InlineData("C", "C", RoundOutcome.Draw)]
    public void Evaluate_FiveMoves_FollowsNonTransitiveCircle(
        string userMove,
        string computerMove,
        RoundOutcome expected)
    {
        var outcome = _sut.Evaluate(FiveMoves, userMove, computerMove);

        Assert.Equal(expected, outcome);
    }

    [Fact]
    public void Evaluate_UnknownMove_ThrowsArgumentExceptionWithErrorCode()
    {
        var ex = Assert.Throws<ArgumentException>(() =>
            _sut.Evaluate(RpsMoves, "Fire", "Rock"));

        Assert.Equal(ErrorCodes.InvalidMove, ex.Message);
    }
}
