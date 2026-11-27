#ifndef PASSWORD_HASH_H
#define PASSWORD_HASH_H

#include <string>

class PasswordHash
{
public:
    static std::string sha256(const std::string& input);
    static std::string randomSalt();
    static std::string makeHash(const std::string& salt, const std::string& password);
    static bool verify(
        const std::string& salt,
        const std::string& password,
        const std::string& expectedHash
    );
};

#endif
