#include "PasswordHash.h"

#include <cstdint>
#include <iomanip>
#include <random>
#include <sstream>
#include <vector>

namespace
{
    uint32_t rotateRight(uint32_t value, uint32_t bits)
    {
        return (value >> bits) | (value << (32 - bits));
    }

    void transformBlock(uint32_t state[8], const uint8_t block[64])
    {
        const uint32_t roundConstants[64] = {
            0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
            0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
            0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
            0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
            0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
            0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
            0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
            0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
        };

        uint32_t words[64];

        for (int index = 0; index < 16; index++)
        {
            words[index] =
                (uint32_t)block[index * 4] << 24 |
                (uint32_t)block[index * 4 + 1] << 16 |
                (uint32_t)block[index * 4 + 2] << 8 |
                (uint32_t)block[index * 4 + 3];
        }

        for (int index = 16; index < 64; index++)
        {
            uint32_t small = rotateRight(words[index - 15], 7) ^
                             rotateRight(words[index - 15], 18) ^
                             (words[index - 15] >> 3);
            uint32_t large = rotateRight(words[index - 2], 17) ^
                             rotateRight(words[index - 2], 19) ^
                             (words[index - 2] >> 10);
            words[index] = words[index - 16] + small + words[index - 7] + large;
        }

        uint32_t a = state[0];
        uint32_t b = state[1];
        uint32_t c = state[2];
        uint32_t d = state[3];
        uint32_t e = state[4];
        uint32_t f = state[5];
        uint32_t g = state[6];
        uint32_t h = state[7];

        for (int index = 0; index < 64; index++)
        {
            uint32_t upper = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
            uint32_t choice = (e & f) ^ ((~e) & g);
            uint32_t first = h + upper + choice + roundConstants[index] + words[index];
            uint32_t lower = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
            uint32_t majority = (a & b) ^ (a & c) ^ (b & c);
            uint32_t second = lower + majority;

            h = g;
            g = f;
            f = e;
            e = d + first;
            d = c;
            c = b;
            b = a;
            a = first + second;
        }

        state[0] += a;
        state[1] += b;
        state[2] += c;
        state[3] += d;
        state[4] += e;
        state[5] += f;
        state[6] += g;
        state[7] += h;
    }
}

std::string PasswordHash::sha256(const std::string& input)
{
    uint32_t state[8] = {
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    };

    std::vector<uint8_t> data(input.begin(), input.end());
    uint64_t bitLength = (uint64_t)data.size() * 8;

    data.push_back(0x80);
    while ((data.size() % 64) != 56)
        data.push_back(0);

    for (int shift = 7; shift >= 0; shift--)
        data.push_back((uint8_t)((bitLength >> (shift * 8)) & 0xff));

    for (size_t offset = 0; offset < data.size(); offset += 64)
        transformBlock(state, data.data() + offset);

    std::ostringstream hex;
    hex << std::hex << std::nouppercase << std::setfill('0');

    for (int index = 0; index < 8; index++)
        hex << std::setw(8) << state[index];

    return hex.str();
}

std::string PasswordHash::randomSalt()
{
    std::random_device device;
    std::ostringstream hex;
    hex << std::hex << std::nouppercase << std::setfill('0');

    for (int index = 0; index < 16; index++)
        hex << std::setw(2) << (device() & 0xff);

    return hex.str();
}

std::string PasswordHash::makeHash(const std::string& salt, const std::string& password)
{
    return sha256(salt + ":" + password);
}

bool PasswordHash::verify(
    const std::string& salt,
    const std::string& password,
    const std::string& expectedHash)
{
    std::string actual = makeHash(salt, password);

    if (actual.size() != expectedHash.size())
        return false;

    unsigned char difference = 0;
    for (size_t index = 0; index < actual.size(); index++)
        difference |= (unsigned char)actual[index] ^ (unsigned char)expectedHash[index];

    return difference == 0;
}
