using FluentValidation;
using Task4.Domain.Constants;

namespace Task4.Application.Features.Game.PlayRound;

public sealed class PlayRoundCommandValidator : AbstractValidator<PlayRoundCommand>
{
    public PlayRoundCommandValidator()
    {
        RuleFor(x => x.RoundId)
            .NotEmpty()
            .WithErrorCode(ErrorCodes.RoundIdRequired)
            .WithMessage(ErrorCodes.RoundIdRequired);

        RuleFor(x => x.UserMove)
            .NotEmpty()
            .WithErrorCode(ErrorCodes.UserMoveRequired)
            .WithMessage(ErrorCodes.UserMoveRequired);
    }
}
