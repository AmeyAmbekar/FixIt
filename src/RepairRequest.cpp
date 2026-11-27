
#include "RepairRequest.h"
#include <iostream>
#include <sstream>

using namespace std;


// ============================================
// CONSTRUCTOR
// ============================================

RepairRequest::RepairRequest(
    string requestId, string customerName,
    string phone, string category,
    string problem, string address,
    string description)
{
    this->requestId = requestId;
    this->customerName = customerName;
    this->phone = phone;
    this->category = category;
    this->problem = problem;
    this->address = address;
    this->description = description;

    this->status = "Pending";
    this->technicianId = "Not Assigned";
}


// ============================================
// GETTER FUNCTIONS
// ============================================

string RepairRequest::getRequestId() const
{
    return requestId;
}

string RepairRequest::getCustomerName() const
{
    return customerName;
}

string RepairRequest::getPhone() const
{
    return phone;
}

string RepairRequest::getCategory() const
{
    return category;
}

string RepairRequest::getProblem() const
{
    return problem;
}

string RepairRequest::getAddress() const
{
    return address;
}

string RepairRequest::getDescription() const
{
    return description;
}

string RepairRequest::getStatus() const
{
    return status;
}

string RepairRequest::getTechnicianId() const
{
    return technicianId;
}


// ============================================
// SETTER FUNCTIONS
// ============================================

void RepairRequest::setStatus(string newStatus)
{
    status = newStatus;
}

void RepairRequest::setTechnicianId(string id)
{
    technicianId = id;
}

void RepairRequest::setCustomerName(string name)
{
    customerName = name;
}

void RepairRequest::setPhone(string phone)
{
    this->phone = phone;
}


// ============================================
// DISPLAY REQUEST DETAILS
// ============================================

void RepairRequest::displayDetails() const
{
    cout << "\n========== REPAIR REQUEST ==========" << endl;

    cout << "Request ID: " << requestId << endl;
    cout << "Customer: " << customerName << endl;
    cout << "Phone: " << phone << endl;
    cout << "Category: " << category << endl;
    cout << "Problem: " << problem << endl;
    cout << "Address: " << address << endl;
    cout << "Description: " << description << endl;
    cout << "Status: " << status << endl;
    cout << "Technician ID: " << technicianId << endl;

    cout << "====================================" << endl;
}


// ============================================
// CONVERT DETAILS INTO FILE STRING
// ============================================

string RepairRequest::toFileString() const
{
    stringstream ss;

    ss << requestId << "|"
       << customerName << "|"
       << phone << "|"
       << category << "|"
       << problem << "|"
       << address << "|"
       << description << "|"
       << status << "|"
       << technicianId;

    return ss.str();
}
