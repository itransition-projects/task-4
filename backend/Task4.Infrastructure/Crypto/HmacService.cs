using System.Security.Cryptography;
using System.Text;
using Org.BouncyCastle.Crypto.Digests;
using Org.BouncyCastle.Crypto.Macs;
using Org.BouncyCastle.Crypto.Parameters;
using Task4.Application.Interfaces;

namespace Task4.Infrastructure.Crypto;

public sealed class HmacService : IHmacService
{
    public string GenerateSecretKey()
    {
        var keyBytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToHexString(keyBytes);
    }

    public int PickRandomIndex(int count)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(count);
        return RandomNumberGenerator.GetInt32(count);
    }

    public string ComputeHmac(string secretKeyHex, string message)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(secretKeyHex);
        ArgumentException.ThrowIfNullOrWhiteSpace(message);

        var keyBytes = Convert.FromHexString(secretKeyHex);
        var messageBytes = Encoding.UTF8.GetBytes(message);

        var hmac = new HMac(new Sha3Digest(256));
        hmac.Init(new KeyParameter(keyBytes));
        hmac.BlockUpdate(messageBytes, 0, messageBytes.Length);

        var result = new byte[hmac.GetMacSize()];
        hmac.DoFinal(result, 0);

        return Convert.ToHexString(result);
    }
}
