using FluentValidation;
using Task4.Domain.Constants;

namespace Task4.Application.Features.Game.StartRound;

public sealed class StartRoundCommandValidator : AbstractValidator<StartRoundCommand>
{
    public StartRoundCommandValidator()
    {
        RuleLevelCascadeMode = CascadeMode.Stop;

        RuleFor(x => x.Moves)
            .NotNull()
                .WithErrorCode(ErrorCodes.MovesRequired)
                .WithMessage(ErrorCodes.MovesRequired)
            .Must(m => m.Count >= 3 && m.Count % 2 == 1)
                .WithErrorCode(ErrorCodes.MovesOddCountMin3)
                .WithMessage(ErrorCodes.MovesOddCountMin3)
            .Must(m => m.All(t => !string.IsNullOrWhiteSpace(t)))
                .WithErrorCode(ErrorCodes.MovesEmptyTitle)
                .WithMessage(ErrorCodes.MovesEmptyTitle)
            .Must(m => m.Select(t => t.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).Count() == m.Count)
                .WithErrorCode(ErrorCodes.MovesDuplicateTitle)
                .WithMessage(ErrorCodes.MovesDuplicateTitle);
    }
}
