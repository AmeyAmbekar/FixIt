#ifndef HTTP_SERVER_H
#define HTTP_SERVER_H

#include <functional>
#include <map>
#include <string>

struct HttpRequest
{
    std::string method;
    std::string path;
    std::map<std::string, std::string> headers;
    std::map<std::string, std::string> query;
    std::string body;
};

struct HttpResponse
{
    int status;
    std::string contentType;
    std::string body;
};

using HttpHandler = std::function<HttpResponse(const HttpRequest&)>;

bool serveHttp(unsigned short port, const HttpHandler& handler);

#endif
