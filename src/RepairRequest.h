
#ifndef REPAIR_REQUEST_H
#define REPAIR_REQUEST_H

#include <string>
using namespace std;

class RepairRequest
{
private:
    string requestId;
    string customerName;
    string phone;
    string category;
    string problem;
    string address;
    string description;
    string status;
    string technicianId;

public:
    RepairRequest(
        string requestId, string customerName,
        string phone, string category,
        string problem, string address,
        string description
    );

    string getRequestId() const;
    string getCustomerName() const;
    string getPhone() const;
    string getCategory() const;
    string getProblem() const;
    string getAddress() const;
    string getDescription() const;
    string getStatus() const;
    string getTechnicianId() const;

    void setStatus(string newStatus);
    void setTechnicianId(string id);
    void setCustomerName(string name);
    void setPhone(string phone);

    void displayDetails() const;
    string toFileString() const;
};

#endif
