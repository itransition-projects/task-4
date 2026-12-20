namespace Task4.Application.Interfaces;

public interface IHmacService
{
    string GenerateSecretKey();
    int PickRandomIndex(int count);
    string ComputeHmac(string secretKeyHex, string message);
}
