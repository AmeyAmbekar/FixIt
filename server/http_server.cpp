#define WIN32_LEAN_AND_MEAN
#include <winsock2.h>
#include <ws2tcpip.h>

#include "http_server.h"

#include <cctype>
#include <exception>
#include <iostream>
#include <sstream>
#include <thread>

#pragma comment(lib, "ws2_32.lib")

namespace
{
    std::string trim(std::string value)
    {
        size_t start = 0;
        while (start < value.size() && std::isspace((unsigned char)value[start]))
            start++;

        size_t end = value.size();
        while (end > start && std::isspace((unsigned char)value[end - 1]))
            end--;

        return value.substr(start, end - start);
    }

    std::string lowerCopy(std::string value)
    {
        for (char& character : value)
            character = (char)std::tolower((unsigned char)character);
        return value;
    }

    std::string urlDecode(const std::string& value, bool plusIsSpace)
    {
        std::string out;

        for (size_t index = 0; index < value.size(); index++)
        {
            if (plusIsSpace && value[index] == '+')
            {
                out.push_back(' ');
                continue;
            }

            if (value[index] == '%' && index + 2 < value.size())
            {
                std::istringstream hex(value.substr(index + 1, 2));
                int decoded = 0;
                if (hex >> std::hex >> decoded)
                {
                    out.push_back((char)decoded);
                    index += 2;
                    continue;
                }
            }

            out.push_back(value[index]);
        }

        return out;
    }

    std::map<std::string, std::string> parseQuery(const std::string& query)
    {
        std::map<std::string, std::string> values;
        size_t start = 0;

        while (start < query.size())
        {
            size_t end = query.find('&', start);
            if (end == std::string::npos)
                end = query.size();

            std::string pair = query.substr(start, end - start);
            size_t equals = pair.find('=');
            std::string key = urlDecode(equals == std::string::npos ? pair : pair.substr(0, equals), true);
            std::string value = equals == std::string::npos ? "" : urlDecode(pair.substr(equals + 1), true);
            if (!key.empty())
                values[key] = value;

            start = end + 1;
        }

        return values;
    }

    const char* reasonPhrase(int status)
    {
        switch (status)
        {
            case 200: return "OK";
            case 201: return "Created";
            case 204: return "No Content";
            case 400: return "Bad Request";
            case 401: return "Unauthorized";
            case 403: return "Forbidden";
            case 404: return "Not Found";
            case 409: return "Conflict";
            case 500: return "Internal Server Error";
            default: return "Error";
        }
    }

    bool sendAll(SOCKET socket, const std::string& data)
    {
        const char* cursor = data.data();
        int remaining = (int)data.size();

        while (remaining > 0)
        {
            int sent = send(socket, cursor, remaining, 0);
            if (sent <= 0)
                return false;
            cursor += sent;
            remaining -= sent;
        }

        return true;
    }

    bool parseRequest(const std::string& raw, HttpRequest& request)
    {
        size_t headerEnd = raw.find("\r\n\r\n");
        if (headerEnd == std::string::npos)
            return false;

        size_t lineEnd = raw.find("\r\n");
        if (lineEnd == std::string::npos)
            return false;

        std::istringstream requestLine(raw.substr(0, lineEnd));
        std::string version;
        std::string target;
        requestLine >> request.method >> target >> version;
        if (request.method.empty() || target.empty())
            return false;

        size_t queryStart = target.find('?');
        if (queryStart == std::string::npos)
        {
            request.path = urlDecode(target, false);
        }
        else
        {
            request.path = urlDecode(target.substr(0, queryStart), false);
            request.query = parseQuery(target.substr(queryStart + 1));
        }

        size_t cursor = lineEnd + 2;
        while (cursor < headerEnd)
        {
            size_t next = raw.find("\r\n", cursor);
            if (next == std::string::npos || next > headerEnd)
                break;

            std::string line = raw.substr(cursor, next - cursor);
            size_t colon = line.find(':');
            if (colon != std::string::npos)
            {
                std::string name = lowerCopy(trim(line.substr(0, colon)));
                std::string value = trim(line.substr(colon + 1));
                request.headers[name] = value;
            }

            cursor = next + 2;
        }

        int contentLength = 0;
        auto lengthHeader = request.headers.find("content-length");
        if (lengthHeader != request.headers.end())
        {
            try
            {
                contentLength = std::stoi(lengthHeader->second);
            }
            catch (...)
            {
                return false;
            }
        }

        if (contentLength < 0 || contentLength > 1024 * 1024)
            return false;

        if ((int)raw.size() < (int)headerEnd + 4 + contentLength)
            return false;

        request.body = raw.substr(headerEnd + 4, contentLength);
        return true;
    }

    int expectedLength(const std::string& raw)
    {
        size_t headerEnd = raw.find("\r\n\r\n");
        if (headerEnd == std::string::npos)
            return -1;

        std::string headers = lowerCopy(raw.substr(0, headerEnd));
        size_t marker = headers.find("content-length:");
        if (marker == std::string::npos)
            return (int)headerEnd + 4;

        size_t start = marker + 15;
        while (start < headers.size() && std::isspace((unsigned char)headers[start]))
            start++;

        try
        {
            int length = std::stoi(headers.substr(start));
            if (length < 0 || length > 1024 * 1024)
                return -2;
            return (int)headerEnd + 4 + length;
        }
        catch (...)
        {
            return -2;
        }
    }
}

bool serveHttp(unsigned short port, const HttpHandler& handler)
{
    WSADATA data;
    if (WSAStartup(MAKEWORD(2, 2), &data) != 0)
    {
        std::cerr << "Network startup failed.\n";
        return false;
    }

    SOCKET listener = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (listener == INVALID_SOCKET)
    {
        std::cerr << "Could not open a network socket.\n";
        WSACleanup();
        return false;
    }

    sockaddr_in address{};
    address.sin_family = AF_INET;
    address.sin_port = htons(port);
    address.sin_addr.s_addr = htonl(INADDR_LOOPBACK);

    if (bind(listener, (sockaddr*)&address, sizeof(address)) == SOCKET_ERROR)
    {
        std::cerr << "Port " << port << " is already in use.\n";
        closesocket(listener);
        WSACleanup();
        return false;
    }

    if (listen(listener, 32) == SOCKET_ERROR)
    {
        std::cerr << "Could not listen for connections.\n";
        closesocket(listener);
        WSACleanup();
        return false;
    }

    std::cout << "FixIt is running at http://localhost:" << port << "\n";
    std::cout << "Keep this window open while you use the application.\n";
    std::cout.flush();

    while (true)
    {
        SOCKET client = accept(listener, NULL, NULL);
        if (client == INVALID_SOCKET)
            continue;

        std::thread([client, &handler]() {
            DWORD timeout = 3000;
            setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, (char*)&timeout, sizeof(timeout));
            setsockopt(client, SOL_SOCKET, SO_SNDTIMEO, (char*)&timeout, sizeof(timeout));

            std::string raw;
            char buffer[8192];
            bool malformed = false;

            while (raw.size() < 1024 * 1024 + 8192)
            {
                int received = recv(client, buffer, sizeof(buffer), 0);
                if (received <= 0)
                    break;

                raw.append(buffer, buffer + received);
                int needed = expectedLength(raw);
                if (needed == -2)
                {
                    malformed = true;
                    break;
                }
                if (needed >= 0 && (int)raw.size() >= needed)
                    break;
            }

            HttpRequest request;
            HttpResponse response{400, "application/json; charset=utf-8",
                                  "{\"ok\":false,\"error\":\"Invalid request.\"}"};

            if (!malformed && parseRequest(raw, request))
            {
                try
                {
                    response = handler(request);
                }
                catch (const std::exception& ex)
                {
                    std::cerr << "Request error: " << ex.what() << "\n";
                    response = {500, "application/json; charset=utf-8",
                                "{\"ok\":false,\"error\":\"Something went wrong. Please try again.\"}"};
                }
                catch (...)
                {
                    response = {500, "application/json; charset=utf-8",
                                "{\"ok\":false,\"error\":\"Something went wrong. Please try again.\"}"};
                }

                std::cout << request.method << " " << request.path
                          << " -> " << response.status << "\n";
            }

            std::ostringstream message;
            message << "HTTP/1.1 " << response.status << " " << reasonPhrase(response.status) << "\r\n";
            message << "Content-Type: " << response.contentType << "\r\n";
            message << "Content-Length: " << response.body.size() << "\r\n";
            message << "Access-Control-Allow-Origin: *\r\n";
            message << "Access-Control-Allow-Headers: Content-Type, Authorization\r\n";
            message << "Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS\r\n";
            message << "Cache-Control: no-store\r\n";
            message << "Connection: close\r\n\r\n";
            message << response.body;
            sendAll(client, message.str());
            closesocket(client);
        }).detach();
    }
}
