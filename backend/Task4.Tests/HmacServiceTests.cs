using Task4.Infrastructure.Crypto;

namespace Task4.Tests;

public sealed class HmacServiceTests
{
    private readonly HmacService _sut = new();

    [Fact]
    public void GenerateSecretKey_ReturnsUnique64CharHex()
    {
        var key1 = _sut.GenerateSecretKey();
        var key2 = _sut.GenerateSecretKey();

        Assert.Equal(64, key1.Length);
        Assert.Equal(64, key2.Length);
        Assert.NotEqual(key1, key2);
        Assert.Matches("^[0-9A-F]{64}$", key1);
    }

    [Fact]
    public void ComputeHmac_IsDeterministicAndSensitiveToInputs()
    {
        var key1 = _sut.GenerateSecretKey();
        var key2 = _sut.GenerateSecretKey();

        var hmacA1 = _sut.ComputeHmac(key1, "Rock");
        var hmacA2 = _sut.ComputeHmac(key1, "Rock");
        var hmacB = _sut.ComputeHmac(key1, "Paper");
        var hmacOtherKey = _sut.ComputeHmac(key2, "Rock");

        Assert.Equal(64, hmacA1.Length);
        Assert.Matches("^[0-9A-F]{64}$", hmacA1);
        Assert.Equal(hmacA1, hmacA2);
        Assert.NotEqual(hmacA1, hmacB);
        Assert.NotEqual(hmacA1, hmacOtherKey);
    }

    [Fact]
    public void PickRandomIndex_ReturnsValueWithinRange()
    {
        for (var i = 0; i < 50; i++)
        {
            var index = _sut.PickRandomIndex(5);
            Assert.InRange(index, 0, 4);
        }
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void PickRandomIndex_NonPositiveCount_Throws(int count)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => _sut.PickRandomIndex(count));
    }
}
