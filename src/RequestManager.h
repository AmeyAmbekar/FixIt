
#ifndef REQUEST_MANAGER_H
#define REQUEST_MANAGER_H

#include "RepairRequest.h"
#include <vector>
#include <string>
using namespace std;

class RequestManager
{
private:
    vector<RepairRequest> requests;
    int nextId;

public:
    RequestManager();

    void createRequest();
    void displayAllRequests() const;
    void viewCustomerRequests(const string& phone) const;
    void updateRequestStatus();
    void assignTechnician();
    void generateRequestBill();

    const vector<RepairRequest>& getAll() const;
    vector<RepairRequest> getByPhone(const string& phone) const;
    const RepairRequest* findById(const string& id) const;

    bool submitRequest(
        const string& name, const string& phone,
        const string& category, const string& problem,
        const string& address, const string& description,
        string& outId, string& error
    );
    bool setStatus(const string& id, const string& status, string& error);
    bool assignTechnicianToRequest(
        const string& requestId, const string& technicianId, string& error
    );
    void updateCustomerIdentity(
        const string& oldPhone, const string& newName, const string& newPhone
    );

    void loadFromFile();
    void saveToFile() const;
};

#endif
