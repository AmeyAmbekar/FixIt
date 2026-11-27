#include "http_server.h"
#include "json_util.h"

#include "Billing.h"
#include "CustomerManager.h"
#include "PasswordHash.h"
#include "RepairManager.h"
#include "RepairTypes.h"
#include "RequestManager.h"
#include "TechnicianManager.h"

#include <cmath>
#include <cctype>
#include <fstream>
#include <iostream>
#include <map>
#include <mutex>
#include <sstream>
#include <vector>

#define WIN32_LEAN_AND_MEAN
#include <windows.h>

using namespace std;

namespace
{
    struct CatalogItem
    {
        const char* category;
        const char* problem;
        const char* difficulty;
        int minutes;
    };

    const CatalogItem CATALOG[] = {
        {"Plumbing", "Leaking Tap", "Easy", 15},
        {"Plumbing", "Blocked Drain", "Medium", 30},
        {"Plumbing", "Low Water Pressure", "Medium", 25},
        {"Electrical", "Light Not Working", "Easy", 10},
        {"Electrical", "Fan Not Working", "Medium", 30},
        {"Electrical", "Switch Not Working", "Medium", 20},
        {"Furniture", "Squeaky Door", "Easy", 10},
        {"Furniture", "Loose Chair", "Easy", 15},
        {"Furniture", "Stuck Drawer", "Easy", 20}
    };

    struct Session
    {
        string token;
        string role;
        string name;
        string email;
        string phone;
    };

    struct AppState
    {
        RepairManager& repairs;
        TechnicianManager& technicians;
        RequestManager& requests;
        CustomerManager& customers;
        map<string, Session>& sessions;
    };

    enum class Access
    {
        Ok,
        Missing,
        Forbidden
    };

    string trim(string value)
    {
        size_t start = 0;
        while (start < value.size() && isspace((unsigned char)value[start]))
            start++;

        size_t end = value.size();
        while (end > start && isspace((unsigned char)value[end - 1]))
            end--;

        return value.substr(start, end - start);
    }

    string lowerCopy(string value)
    {
        for (char& character : value)
            character = (char)tolower((unsigned char)character);
        return value;
    }

    string trimOuter(string value)
    {
        while (!value.empty() && isspace((unsigned char)value.back()))
            value.pop_back();

        size_t start = 0;
        while (start < value.size() && isspace((unsigned char)value[start]))
            start++;

        return value.substr(start);
    }

    bool breaksFile(const string& value)
    {
        return value.find_first_of("|\r\n") != string::npos;
    }

    string canonicalCategory(const string& value)
    {
        string lowered = lowerCopy(trim(value));
        if (lowered == "plumbing") return "Plumbing";
        if (lowered == "electrical") return "Electrical";
        if (lowered == "furniture") return "Furniture";
        return "";
    }

    string field(const map<string, string>& fields, const string& key)
    {
        auto found = fields.find(key);
        if (found == fields.end())
            return "";
        return trim(found->second);
    }

    HttpResponse jsonError(int status, const string& message)
    {
        return {
            status,
            "application/json; charset=utf-8",
            string("{\"ok\":false,\"error\":") + jsonString(message) + "}"
        };
    }

    HttpResponse jsonOk(const string& inner, int status = 200)
    {
        string body = "{\"ok\":true";
        if (!inner.empty())
        {
            body += ",";
            body += inner;
        }
        body += "}";
        return {status, "application/json; charset=utf-8", body};
    }

    string jsonNumber(double value)
    {
        if (std::isfinite(value) && std::floor(value) == value && std::fabs(value) < 1000000000.0)
            return to_string((long long)value);

        ostringstream stream;
        stream.setf(ios::fixed);
        stream.precision(2);
        stream << value;
        return stream.str();
    }

    string userJson(const Session& session)
    {
        return string("\"user\":{")
            + "\"role\":" + jsonString(session.role) + ","
            + "\"name\":" + jsonString(session.name) + ","
            + "\"email\":" + jsonString(session.email) + ","
            + "\"phone\":" + jsonString(session.phone)
            + "}";
    }

    string technicianJson(const Technician& technician)
    {
        return string("{")
            + "\"id\":" + jsonString(technician.getId()) + ","
            + "\"name\":" + jsonString(technician.getName()) + ","
            + "\"phone\":" + jsonString(technician.getPhone()) + ","
            + "\"specialization\":" + jsonString(technician.getSpecialization()) + ","
            + "\"experience\":" + to_string(technician.getExperience()) + ","
            + "\"availability\":" + jsonString(technician.getAvailability())
            + "}";
    }

    string techniciansJson(const vector<Technician>& technicians)
    {
        string out = "\"technicians\":[";
        for (size_t index = 0; index < technicians.size(); index++)
        {
            if (index > 0)
                out += ",";
            out += technicianJson(technicians[index]);
        }
        out += "]";
        return out;
    }

    string requestJson(const RepairRequest& request)
    {
        return string("{")
            + "\"requestId\":" + jsonString(request.getRequestId()) + ","
            + "\"customerName\":" + jsonString(request.getCustomerName()) + ","
            + "\"phone\":" + jsonString(request.getPhone()) + ","
            + "\"category\":" + jsonString(request.getCategory()) + ","
            + "\"problem\":" + jsonString(request.getProblem()) + ","
            + "\"address\":" + jsonString(request.getAddress()) + ","
            + "\"description\":" + jsonString(request.getDescription()) + ","
            + "\"status\":" + jsonString(request.getStatus()) + ","
            + "\"technicianId\":" + jsonString(request.getTechnicianId())
            + "}";
    }

    string requestsJson(const vector<RepairRequest>& requests)
    {
        string out = "\"requests\":[";
        for (size_t index = 0; index < requests.size(); index++)
        {
            if (index > 0)
                out += ",";
            out += requestJson(requests[index]);
        }
        out += "]";
        return out;
    }

    class CoutCapture
    {
    public:
        CoutCapture() : previous(cout.rdbuf(buffer.rdbuf())) {}
        ~CoutCapture() { cout.rdbuf(previous); }
        string str() const { return buffer.str(); }

    private:
        ostringstream buffer;
        streambuf* previous;
    };

    string billJson(const RepairRequest& request)
    {
        Billing billing;
        double labour = billing.calculateLabourCost(request.getCategory(), request.getProblem());
        double materials = billing.calculateMaterialCost(request.getCategory(), request.getProblem());
        double total = labour + materials;
        CoutCapture captureStream;
        billing.generateBill(request.getRequestId(), request.getCategory(), request.getProblem());
        string receipt = trimOuter(captureStream.str());

        return string("{")
            + "\"requestId\":" + jsonString(request.getRequestId()) + ","
            + "\"customerName\":" + jsonString(request.getCustomerName()) + ","
            + "\"phone\":" + jsonString(request.getPhone()) + ","
            + "\"category\":" + jsonString(request.getCategory()) + ","
            + "\"problem\":" + jsonString(request.getProblem()) + ","
            + "\"status\":" + jsonString(request.getStatus()) + ","
            + "\"technicianId\":" + jsonString(request.getTechnicianId()) + ","
            + "\"labour\":" + jsonNumber(labour) + ","
            + "\"materials\":" + jsonNumber(materials) + ","
            + "\"total\":" + jsonNumber(total) + ","
            + "\"receipt\":" + jsonString(receipt)
            + "}";
    }

    string capture(Repair* repair, void (Repair::*method)())
    {
        CoutCapture captureStream;
        (repair->*method)();
        return trimOuter(captureStream.str());
    }

    Repair* makeRepair(const string& category, const string& problem)
    {
        for (const auto& item : CATALOG)
        {
            if (category != item.category || problem != item.problem)
                continue;

            if (category == "Plumbing")
                return new PlumbingRepair(item.problem, item.difficulty, item.minutes);
            if (category == "Electrical")
                return new ElectricalRepair(item.problem, item.difficulty, item.minutes);
            if (category == "Furniture")
                return new FurnitureRepair(item.problem, item.difficulty, item.minutes);
        }

        return nullptr;
    }

    string servicesJson()
    {
        const char* names[] = {"Plumbing", "Electrical", "Furniture"};
        Billing billing;
        string out = "\"categories\":[";

        for (int categoryIndex = 0; categoryIndex < 3; categoryIndex++)
        {
            if (categoryIndex > 0)
                out += ",";

            out += "{\"name\":" + jsonString(names[categoryIndex]) + ",\"problems\":[";
            bool firstProblem = true;

            for (const auto& item : CATALOG)
            {
                if (string(item.category) != names[categoryIndex])
                    continue;
                if (!firstProblem)
                    out += ",";
                firstProblem = false;
                double labour = billing.calculateLabourCost(item.category, item.problem);
                double materials = billing.calculateMaterialCost(item.category, item.problem);
                out += "{\"name\":" + jsonString(item.problem)
                    + ",\"difficulty\":" + jsonString(item.difficulty)
                    + ",\"estimatedTime\":" + to_string(item.minutes)
                    + ",\"labourCost\":" + jsonNumber(labour)
                    + ",\"materialCost\":" + jsonNumber(materials)
                    + ",\"estimatedCost\":" + jsonNumber(labour + materials) + "}";
            }

            out += "]}";
        }

        out += "]";
        return out;
    }

    bool readJson(const HttpRequest& request, map<string, string>& fields, string& error)
    {
        if (trim(request.body).empty())
        {
            error = "Invalid request data.";
            return false;
        }

        return parseFlatJson(request.body, fields, error);
    }

    string tokenFrom(const HttpRequest& request)
    {
        auto header = request.headers.find("authorization");
        if (header == request.headers.end())
            return "";

        string value = trim(header->second);
        if (value.size() < 7 || lowerCopy(value.substr(0, 7)) != "bearer ")
            return "";

        return trim(value.substr(7));
    }

    Access requireRole(const HttpRequest& request, AppState& app, const string& role, Session& session)
    {
        string token = tokenFrom(request);
        auto found = app.sessions.find(token);
        if (token.empty() || found == app.sessions.end())
            return Access::Missing;
        if (!role.empty() && found->second.role != role)
            return Access::Forbidden;

        session = found->second;
        return Access::Ok;
    }

    HttpResponse accessError(Access access)
    {
        if (access == Access::Missing)
            return jsonError(401, "Please sign in to continue.");
        return jsonError(403, "You do not have access to this page.");
    }

    Session openSession(
        AppState& app, const string& role,
        const string& name, const string& email, const string& phone)
    {
        Session session;
        session.token = PasswordHash::randomSalt() + PasswordHash::randomSalt();
        session.role = role;
        session.name = name;
        session.email = email;
        session.phone = phone;
        app.sessions[session.token] = session;
        return session;
    }

    string sessionPayload(const Session& session)
    {
        return string("\"token\":") + jsonString(session.token) + "," + userJson(session);
    }

    bool loadAdmin(string& salt, string& hash)
    {
        ifstream file("data/admin.txt");
        if (!file)
            return false;

        string line;
        if (!getline(file, line))
            return false;
        if (!line.empty() && line.back() == '\r')
            line.pop_back();

        size_t separator = line.find('|');
        if (separator == string::npos)
            return false;

        salt = line.substr(0, separator);
        hash = line.substr(separator + 1);
        return !salt.empty() && !hash.empty();
    }

    void ensureAdmin()
    {
        string salt;
        string hash;
        if (loadAdmin(salt, hash))
            return;

        salt = PasswordHash::randomSalt();
        hash = PasswordHash::makeHash(salt, "admin123");
        ofstream file("data/admin.txt");
        if (file)
            file << salt << "|" << hash << "\n";
    }

    bool adminPasswordMatches(const string& username, const string& password)
    {
        if (username != "admin")
            return false;

        string salt;
        string hash;
        if (!loadAdmin(salt, hash))
            return false;

        return PasswordHash::verify(salt, password, hash);
    }

    bool validTechnicianId(const string& id)
    {
        if (id.empty() || id.size() > 20)
            return false;

        for (char character : id)
        {
            if (!isalnum((unsigned char)character) && character != '-' && character != '_')
                return false;
        }

        return true;
    }

    bool digitsBetween(const string& value, size_t minimum, size_t maximum)
    {
        if (value.size() < minimum || value.size() > maximum)
            return false;

        for (char character : value)
        {
            if (!isdigit((unsigned char)character))
                return false;
        }

        return true;
    }

    void moveToExecutableDirectory()
    {
        char path[MAX_PATH];
        DWORD length = GetModuleFileNameA(NULL, path, MAX_PATH);
        if (length == 0 || length >= MAX_PATH)
            return;

        string full(path, length);
        size_t slash = full.find_last_of("\\/");
        if (slash != string::npos)
            SetCurrentDirectoryA(full.substr(0, slash).c_str());
    }

    HttpResponse missingInterface()
    {
        string html =
            "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>FixIt</title></head>"
            "<body style=\"font-family:Segoe UI,sans-serif;background:#f5f8fc;color:#152033;padding:48px\">"
            "<h1>FixIt</h1><p>The interface files are missing. Run start.bat from the project folder.</p>"
            "</body></html>";
        return {200, "text/html; charset=utf-8", html};
    }

    string contentTypeFor(const string& path)
    {
        size_t dot = path.find_last_of('.');
        string extension = dot == string::npos ? "" : lowerCopy(path.substr(dot));
        if (extension == ".html") return "text/html; charset=utf-8";
        if (extension == ".js") return "text/javascript; charset=utf-8";
        if (extension == ".css") return "text/css; charset=utf-8";
        if (extension == ".svg") return "image/svg+xml";
        if (extension == ".png") return "image/png";
        if (extension == ".ico") return "image/x-icon";
        if (extension == ".json") return "application/json";
        if (extension == ".woff2") return "font/woff2";
        return "application/octet-stream";
    }

    bool readBinary(const string& path, string& contents)
    {
        ifstream file(path, ios::binary);
        if (!file)
            return false;
        ostringstream stream;
        stream << file.rdbuf();
        contents = stream.str();
        return true;
    }

    bool insideRoot(const string& fullPath, const string& rootPath)
    {
        string full = lowerCopy(fullPath);
        string root = lowerCopy(rootPath);
        if (full == root)
            return true;
        if (!root.empty() && root.back() != '\\')
            root.push_back('\\');
        return full.rfind(root, 0) == 0;
    }

    HttpResponse serveStatic(string urlPath)
    {
        if (urlPath.empty() || urlPath[0] != '/' || urlPath.find("..") != string::npos)
            return jsonError(404, "Page not found.");

        string relative = urlPath == "/" ? "index.html" : urlPath.substr(1);
        for (char& character : relative)
        {
            if (character == '/')
                character = '\\';
        }

        const char* rootName = "frontend\\dist";
        char rootPath[MAX_PATH];
        char fullPath[MAX_PATH];
        string combined = string(rootName) + "\\" + relative;

        if (!GetFullPathNameA(rootName, MAX_PATH, rootPath, NULL))
            return missingInterface();
        if (!GetFullPathNameA(combined.c_str(), MAX_PATH, fullPath, NULL))
            return jsonError(404, "Page not found.");
        if (!insideRoot(fullPath, rootPath))
            return jsonError(400, "Invalid path.");

        string contents;
        if (!readBinary(fullPath, contents))
        {
            bool hasExtension = relative.find('.') != string::npos;
            if (!hasExtension)
            {
                string indexPath = string(rootPath) + "\\index.html";
                if (readBinary(indexPath, contents))
                    return {200, "text/html; charset=utf-8", contents};
            }

            if (urlPath == "/" || urlPath == "/index.html")
                return missingInterface();
            return {404, "text/plain; charset=utf-8", "Not found"};
        }

        return {200, contentTypeFor(fullPath), contents};
    }

    HttpResponse route(const HttpRequest& request, AppState& app)
    {
        if (request.method == "OPTIONS")
            return {204, "text/plain", ""};

        if (request.path == "/api/health" && request.method == "GET")
            return jsonOk("\"service\":\"FixIt\"");

        if (request.path == "/api/auth/admin/login" && request.method == "POST")
        {
            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string username = field(fields, "username");
            string password = fields.count("password") ? fields["password"] : "";
            if (username.empty() || password.empty())
                return jsonError(400, "Username and password are required.");
            if (!adminPasswordMatches(username, password))
                return jsonError(401, "Incorrect username or password.");

            Session session = openSession(app, "admin", "Administrator", "", "");
            return jsonOk(sessionPayload(session));
        }

        if (request.path == "/api/auth/customer/register" && request.method == "POST")
        {
            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string password = fields.count("password") ? fields["password"] : "";
            if (!app.customers.registerCustomer(
                    field(fields, "name"), field(fields, "phone"),
                    field(fields, "email"), password, error))
                return jsonError(400, error);

            Customer customer;
            if (!app.customers.authenticate(field(fields, "email"), password, customer))
                return jsonError(500, "The account was saved, but sign-in failed.");

            Session session = openSession(
                app, "customer", customer.getName(), customer.getEmail(), customer.getPhone());
            return jsonOk(sessionPayload(session), 201);
        }

        if (request.path == "/api/auth/customer/login" && request.method == "POST")
        {
            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string password = fields.count("password") ? fields["password"] : "";
            if (field(fields, "email").empty() || password.empty())
                return jsonError(400, "Email and password are required.");

            Customer customer;
            if (!app.customers.authenticate(field(fields, "email"), password, customer))
                return jsonError(401, "Incorrect email or password.");

            Session session = openSession(
                app, "customer", customer.getName(), customer.getEmail(), customer.getPhone());
            return jsonOk(sessionPayload(session));
        }

        if (request.path == "/api/auth/logout" && request.method == "POST")
        {
            app.sessions.erase(tokenFrom(request));
            return jsonOk("\"message\":\"Signed out.\"");
        }

        if (request.path == "/api/auth/me" && request.method == "GET")
        {
            Session session;
            Access access = requireRole(request, app, "", session);
            if (access != Access::Ok)
                return accessError(access);
            return jsonOk(userJson(session));
        }

        if (request.path == "/api/services" && request.method == "GET")
            return jsonOk(servicesJson());

        if (request.path.rfind("/api/", 0) != 0)
        {
            if (request.method != "GET")
                return jsonError(405, "Method not allowed.");
            return serveStatic(request.path);
        }

        Session session;
        Access access = requireRole(request, app, "", session);
        if (access != Access::Ok)
            return accessError(access);

        if (request.path == "/api/diagnose" && request.method == "POST")
        {
            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string category = canonicalCategory(field(fields, "category"));
            string problem = field(fields, "problem");
            Repair* repair = makeRepair(category, problem);
            if (repair == nullptr)
                return jsonError(400, "Choose a problem from the service list.");

            string diagnosis = capture(repair, &Repair::diagnose);
            string tools = capture(repair, &Repair::showTools);
            string steps = capture(repair, &Repair::showSteps);
            app.repairs.addToHistory(repair);

            string inner = string("\"problem\":") + jsonString(repair->getProblem())
                + ",\"category\":" + jsonString(repair->getCategory())
                + ",\"difficulty\":" + jsonString(repair->getDifficulty())
                + ",\"estimatedTime\":" + to_string(repair->getEstimatedTime())
                + ",\"diagnosis\":" + jsonString(diagnosis)
                + ",\"tools\":" + jsonString(tools)
                + ",\"steps\":" + jsonString(steps);
            return jsonOk(inner);
        }

        if (request.path == "/api/technicians" && request.method == "GET")
        {
            string specialization = field(request.query, "specialization");
            string queryText = lowerCopy(field(request.query, "q"));

            vector<Technician> list = specialization.empty()
                ? app.technicians.getAll()
                : app.technicians.findBySpecialization(specialization);

            if (!queryText.empty())
            {
                vector<Technician> filtered;
                for (const auto& tech : list)
                {
                    if (lowerCopy(tech.getId()).find(queryText) != string::npos
                        || lowerCopy(tech.getName()).find(queryText) != string::npos
                        || lowerCopy(tech.getPhone()).find(queryText) != string::npos
                        || lowerCopy(tech.getSpecialization()).find(queryText) != string::npos
                        || lowerCopy(tech.getAvailability()).find(queryText) != string::npos)
                    {
                        filtered.push_back(tech);
                    }
                }
                list = filtered;
            }

            return jsonOk(techniciansJson(list));
        }

        if (request.path == "/api/technicians" && request.method == "POST")
        {
            if (session.role != "admin")
                return jsonError(403, "You do not have access to this page.");

            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string id = field(fields, "id");
            string name = field(fields, "name");
            string phone = field(fields, "phone");
            string specialization = canonicalCategory(field(fields, "specialization"));
            string availability = field(fields, "availability");
            string experienceText = field(fields, "experience");

            if (!validTechnicianId(id) || name.size() < 2 || !digitsBetween(phone, 7, 15)
                || specialization.empty() || availability.empty())
                return jsonError(400, "Please complete every technician field with valid details.");

            if (name.size() > 60 || availability.size() > 40)
                return jsonError(400, "Please shorten the technician details.");

            if (name.find(',') != string::npos || phone.find(',') != string::npos
                || availability.find(',') != string::npos || breaksFile(name) || breaksFile(availability))
                return jsonError(400, "Commas, line breaks and the | character are not allowed.");

            int experience = 0;
            try
            {
                size_t used = 0;
                experience = stoi(experienceText, &used);
                if (used != experienceText.size())
                    throw invalid_argument("experience");
            }
            catch (...)
            {
                return jsonError(400, "Experience must be a whole number of years.");
            }

            if (experience < 0 || experience > 60)
                return jsonError(400, "Experience must be between 0 and 60 years.");

            Technician technician(id, name, phone, specialization, experience, availability);
            if (!app.technicians.addTechnician(technician))
                return jsonError(409, "A technician with this ID already exists.");

            return jsonOk(string("\"message\":\"Technician added.\"") + ",\"technician\":" + technicianJson(technician), 201);
        }

        if (request.path == "/api/stats" && request.method == "GET")
        {
            if (session.role != "admin")
                return jsonError(403, "You do not have access to this page.");

            int pending = 0;
            int assigned = 0;
            int completed = 0;
            for (const auto& item : app.requests.getAll())
            {
                if (item.getStatus() == "Pending") pending++;
                else if (item.getStatus() == "Assigned") assigned++;
                else if (item.getStatus() == "Completed") completed++;
            }

            string inner = string("\"stats\":{")
                + "\"totalRequests\":" + to_string(app.requests.getAll().size()) + ","
                + "\"pending\":" + to_string(pending) + ","
                + "\"assigned\":" + to_string(assigned) + ","
                + "\"completed\":" + to_string(completed) + ","
                + "\"technicians\":" + to_string(app.technicians.getAll().size()) + ","
                + "\"customers\":" + to_string(app.customers.count()) + ","
                + "\"diagnoses\":" + to_string(app.repairs.getHistory().size())
                + "}";
            return jsonOk(inner);
        }

        if (request.path == "/api/requests" && request.method == "GET")
        {
            if (session.role != "admin")
                return jsonError(403, "You do not have access to this page.");
            return jsonOk(requestsJson(app.requests.getAll()));
        }

        if (request.path == "/api/requests" && request.method == "POST")
        {
            if (session.role != "customer")
                return jsonError(403, "You do not have access to this page.");

            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string category = canonicalCategory(field(fields, "category"));
            string problem = field(fields, "problem");
            string address = field(fields, "address");
            string description = field(fields, "description");

            if (problem.size() < 3 || address.size() < 5)
                return jsonError(400, "Please describe the problem and enter the visit address.");
            if (problem.size() > 80 || address.size() > 200 || description.size() > 500)
                return jsonError(400, "Please shorten the request details.");
            if (breaksFile(problem) || breaksFile(address) || breaksFile(description))
                return jsonError(400, "Please remove the | character and line breaks.");

            string requestId;
            if (!app.requests.submitRequest(
                    session.name, session.phone, category, problem,
                    address, description, requestId, error))
                return jsonError(400, error);

            const RepairRequest* created = app.requests.findById(requestId);
            string inner = string("\"message\":\"Repair request submitted.\"")
                + ",\"requestId\":" + jsonString(requestId);
            if (created != nullptr)
                inner += ",\"request\":" + requestJson(*created);
            return jsonOk(inner, 201);
        }

        if (request.path == "/api/requests/status" && request.method == "POST")
        {
            if (session.role != "admin")
                return jsonError(403, "You do not have access to this page.");

            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            if (!app.requests.setStatus(field(fields, "requestId"), field(fields, "status"), error))
                return jsonError(400, error);

            return jsonOk("\"message\":\"Request status updated.\"");
        }

        if (request.path == "/api/requests/assign" && request.method == "POST")
        {
            if (session.role != "admin")
                return jsonError(403, "You do not have access to this page.");

            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string requestId = field(fields, "requestId");
            string technicianId = field(fields, "technicianId");
            if (app.technicians.findById(technicianId) == nullptr)
                return jsonError(400, "That technician does not exist.");
            if (!app.requests.assignTechnicianToRequest(requestId, technicianId, error))
                return jsonError(400, error);

            return jsonOk("\"message\":\"Technician assigned.\"");
        }

        if (request.path == "/api/bills" && request.method == "POST")
        {
            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            const RepairRequest* item = app.requests.findById(field(fields, "requestId"));
            if (item == nullptr)
                return jsonError(404, "That repair request could not be found.");
            if (session.role == "customer" && item->getPhone() != session.phone)
                return jsonError(403, "You can only view your own bills.");
            if (session.role != "admin" && session.role != "customer")
                return jsonError(403, "You do not have access to this page.");

            return jsonOk(string("\"bill\":") + billJson(*item));
        }

        if (request.path == "/api/my/requests" && request.method == "GET")
        {
            if (session.role != "customer")
                return jsonError(403, "You do not have access to this page.");
            return jsonOk(requestsJson(app.requests.getByPhone(session.phone)));
        }

        if (request.path == "/api/my/bills" && request.method == "GET")
        {
            if (session.role != "customer")
                return jsonError(403, "You do not have access to this page.");

            vector<RepairRequest> mine = app.requests.getByPhone(session.phone);
            string out = "\"bills\":[";
            for (size_t index = 0; index < mine.size(); index++)
            {
                if (index > 0)
                    out += ",";
                out += billJson(mine[index]);
            }
            out += "]";
            return jsonOk(out);
        }

        if (request.path == "/api/my/profile" && request.method == "GET")
        {
            if (session.role != "customer")
                return jsonError(403, "You do not have access to this page.");
            return jsonOk(userJson(session));
        }

        if (request.path == "/api/my/profile" && request.method == "PUT")
        {
            if (session.role != "customer")
                return jsonError(403, "You do not have access to this page.");

            map<string, string> fields;
            string error;
            if (!readJson(request, fields, error))
                return jsonError(400, error);

            string name = field(fields, "name");
            string phone = field(fields, "phone");
            string email = field(fields, "email");
            string password = fields.count("password") ? fields["password"] : "";
            string oldPhone = session.phone;

            if (!app.customers.updateProfile(session.email, name, phone, email, password, error))
                return jsonError(400, error);

            Customer updated;
            if (!password.empty())
            {
                if (!app.customers.authenticate(email, password, updated))
                    return jsonError(500, "The profile was saved, but it could not be reloaded.");
            }
            else
            {
                updated = Customer(name, phone, lowerCopy(email), "", "");
            }

            app.requests.updateCustomerIdentity(oldPhone, updated.getName(), updated.getPhone());

            auto stored = app.sessions.find(session.token);
            if (stored != app.sessions.end())
            {
                stored->second.name = updated.getName();
                stored->second.phone = updated.getPhone();
                stored->second.email = lowerCopy(email);
                session = stored->second;
            }

            return jsonOk(string("\"message\":\"Profile updated.\"") + "," + userJson(session));
        }

        return jsonError(404, "That action is not available.");
    }
}

int main()
{
    moveToExecutableDirectory();
    CreateDirectoryA("data", NULL);

    const string knownHash = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
    if (PasswordHash::sha256("abc") != knownHash)
    {
        cerr << "Password hashing self-check failed.\n";
        return 1;
    }

    ensureAdmin();

    RepairManager repairs;
    TechnicianManager technicians;
    RequestManager requests;
    CustomerManager customers;
    map<string, Session> sessions;
    AppState app{repairs, technicians, requests, customers, sessions};
    mutex appMutex;

    if (!serveHttp(8080, [&](const HttpRequest& request) {
            lock_guard<mutex> lock(appMutex);
            return route(request, app);
        }))
    {
        return 1;
    }

    return 0;
}
