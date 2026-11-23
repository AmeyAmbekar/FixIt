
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

    void loadFromFile();
    void saveToFile() const;
};

#endif
