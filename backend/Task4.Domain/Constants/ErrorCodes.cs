namespace Task4.Domain.Constants;

public static class ErrorCodes
{
    public const string MovesRequired = "MOVES_REQUIRED";
    public const string MovesOddCountMin3 = "MOVES_ODD_COUNT_MIN_3";
    public const string MovesEmptyTitle = "MOVES_EMPTY_TITLE";
    public const string MovesDuplicateTitle = "MOVES_DUPLICATE_TITLE";

    public const string RoundIdRequired = "ROUND_ID_REQUIRED";
    public const string UserMoveRequired = "USER_MOVE_REQUIRED";

    public const string RoundNotFound = "ROUND_NOT_FOUND";
    public const string InvalidMove = "INVALID_MOVE";
}
