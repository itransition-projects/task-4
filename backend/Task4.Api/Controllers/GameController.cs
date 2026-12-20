using MediatR;
using Microsoft.AspNetCore.Mvc;
using Task4.Application.Features.Game.PlayRound;
using Task4.Application.Features.Game.StartRound;

namespace Task4.Api.Controllers;

[ApiController]
[Route("api/game")]
public sealed class GameController(ISender sender) : ControllerBase
{
    [HttpPost("start")]
    public async Task<ActionResult<StartRoundResponse>> Start(
        [FromBody] StartRoundCommand command,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(command, cancellationToken);
        return Ok(result);
    }

    [HttpPost("play")]
    public async Task<ActionResult<PlayRoundResponse>> Play(
        [FromBody] PlayRoundCommand command,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(command, cancellationToken);
        return Ok(result);
    }
}
