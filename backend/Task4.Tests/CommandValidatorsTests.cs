using Task4.Application.Features.Game.PlayRound;
using Task4.Application.Features.Game.StartRound;
using Task4.Domain.Constants;

namespace Task4.Tests;

public sealed class CommandValidatorsTests
{
    private readonly StartRoundCommandValidator _startValidator = new();
    private readonly PlayRoundCommandValidator _playValidator = new();

    [Theory]
    [InlineData(3)]
    [InlineData(5)]
    [InlineData(7)]
    public void StartRound_ValidOddMoves_Passes(int count)
    {
        var moves = Enumerable.Range(1, count).Select(i => $"Move{i}").ToList();
        var result = _startValidator.Validate(new StartRoundCommand(moves));

        Assert.True(result.IsValid);
    }

    [Fact]
    public void StartRound_NullMoves_FailsWithMovesRequired()
    {
        var result = _startValidator.Validate(new StartRoundCommand(null!));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.MovesRequired);
    }

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(4)]
    [InlineData(6)]
    public void StartRound_EvenOrTooFewMoves_FailsWithMovesOddCountMin3(int count)
    {
        var moves = Enumerable.Range(1, count).Select(i => $"Move{i}").ToList();
        var result = _startValidator.Validate(new StartRoundCommand(moves));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.MovesOddCountMin3);
    }

    [Fact]
    public void StartRound_EmptyMoveTitle_FailsWithMovesEmptyTitle()
    {
        var result = _startValidator.Validate(new StartRoundCommand(["Rock", "   ", "Scissors"]));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.MovesEmptyTitle);
    }

    [Fact]
    public void StartRound_DuplicateMoveTitles_FailsWithMovesDuplicateTitle()
    {
        var result = _startValidator.Validate(new StartRoundCommand(["Rock", "rock", "Paper"]));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.MovesDuplicateTitle);
    }

    [Fact]
    public void PlayRound_EmptyFields_FailsWithExpectedErrorCodes()
    {
        var result = _playValidator.Validate(new PlayRoundCommand("", " "));

        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.RoundIdRequired);
        Assert.Contains(result.Errors, e => e.ErrorCode == ErrorCodes.UserMoveRequired);
    }
}
