#ifndef JSON_UTIL_H
#define JSON_UTIL_H

#include <cctype>
#include <cstdio>
#include <map>
#include <string>

inline std::string jsonEscape(const std::string& value)
{
    std::string out;
    out.reserve(value.size() + 8);

    for (unsigned char character : value)
    {
        switch (character)
        {
            case '"': out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n"; break;
            case '\r': out += "\\r"; break;
            case '\t': out += "\\t"; break;
            default:
                if (character < 0x20)
                {
                    char buffer[8];
                    std::snprintf(buffer, sizeof(buffer), "\\u%04x", character);
                    out += buffer;
                }
                else
                {
                    out.push_back((char)character);
                }
        }
    }

    return out;
}

inline std::string jsonString(const std::string& value)
{
    return "\"" + jsonEscape(value) + "\"";
}

class FlatJsonParser
{
public:
    FlatJsonParser(const std::string& text, std::map<std::string, std::string>& out)
        : text(text), out(out), index(0) {}

    bool parse()
    {
        if (!consume('{'))
            return fail();

        skip();
        if (consume('}'))
            return finish();

        while (true)
        {
            std::string key;
            std::string value;
            if (!parseString(key) || !consume(':') || !parseValue(value))
                return false;

            out[key] = value;
            skip();

            if (consume('}'))
                return finish();
            if (!consume(','))
                return fail();
        }
    }

    const std::string& message() const { return error; }

private:
    const std::string& text;
    std::map<std::string, std::string>& out;
    size_t index;
    std::string error;

    void skip()
    {
        while (index < text.size() && std::isspace((unsigned char)text[index]))
            index++;
    }

    bool consume(char expected)
    {
        skip();
        if (index < text.size() && text[index] == expected)
        {
            index++;
            return true;
        }
        return false;
    }

    bool fail()
    {
        error = "Invalid request data.";
        return false;
    }

    bool finish()
    {
        skip();
        if (index != text.size())
            return fail();
        return true;
    }

    bool parseString(std::string& value)
    {
        skip();
        if (index >= text.size() || text[index] != '"')
            return fail();

        index++;
        value.clear();

        while (index < text.size())
        {
            char character = text[index++];
            if (character == '"')
                return true;

            if (character != '\\')
            {
                value.push_back(character);
                continue;
            }

            if (index >= text.size())
                return fail();

            char escaped = text[index++];
            if (escaped == '"' || escaped == '\\' || escaped == '/')
                value.push_back(escaped);
            else if (escaped == 'n')
                value.push_back('\n');
            else if (escaped == 'r')
                value.push_back('\r');
            else if (escaped == 't')
                value.push_back('\t');
            else if (escaped == 'u')
            {
                if (index + 4 > text.size())
                    return fail();
                index += 4;
                value.push_back('?');
            }
            else
            {
                value.push_back(escaped);
            }
        }

        return fail();
    }

    bool parseValue(std::string& value)
    {
        skip();
        if (index >= text.size())
            return fail();

        if (text[index] == '"')
            return parseString(value);

        if (text[index] == '-' || std::isdigit((unsigned char)text[index]))
        {
            size_t start = index;
            if (text[index] == '-')
                index++;
            while (index < text.size() &&
                   (std::isdigit((unsigned char)text[index]) || text[index] == '.'))
                index++;
            value = text.substr(start, index - start);
            return true;
        }

        if (text.compare(index, 4, "true") == 0)
        {
            value = "true";
            index += 4;
            return true;
        }

        if (text.compare(index, 5, "false") == 0)
        {
            value = "false";
            index += 5;
            return true;
        }

        if (text.compare(index, 4, "null") == 0)
        {
            value.clear();
            index += 4;
            return true;
        }

        return fail();
    }
};

inline bool parseFlatJson(
    const std::string& text,
    std::map<std::string, std::string>& out,
    std::string& error)
{
    FlatJsonParser parser(text, out);
    if (!parser.parse())
    {
        error = parser.message().empty() ? "Invalid request data." : parser.message();
        return false;
    }

    return true;
}

#endif
