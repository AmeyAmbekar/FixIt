
#include "RequestManager.h"
#include "Billing.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <limits>

using namespace std;


// ============================================
// CONSTRUCTOR
// ============================================

RequestManager::RequestManager()
{
    nextId = 1;
    loadFromFile();
}


// ============================================
// CREATE REPAIR REQUEST
// ============================================

void RequestManager::createRequest()
{
    string name, phone, category, problem;
    string address, description;

    cout << "\n===== CREATE REPAIR REQUEST =====\n";

    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    cout << "Customer Name: ";
    getline(cin, name);

    cout << "Phone Number: ";
    getline(cin, phone);

    cout << "\n1. Plumbing\n";
    cout << "2. Electrical\n";
    cout << "3. Furniture\n";

    cout << "Select Category: ";

    int choice;
    cin >> choice;

    if (choice == 1)
        category = "Plumbing";
    else if (choice == 2)
        category = "Electrical";
    else if (choice == 3)
        category = "Furniture";
    else
    {
        cout << "Invalid category.\n";
        return;
    }

    cin.ignore(numeric_limits<streamsize>::max(), '\n');

    cout << "Enter Problem: ";
    getline(cin, problem);

    cout << "Enter Address: ";
    getline(cin, address);

    cout << "Describe the Issue: ";
    getline(cin, description);

    string id = "REQ" + to_string(nextId++);

    requests.emplace_back(
        id, name, phone, category,
        problem, address, description
    );

    saveToFile();

    cout << "\nRepair request submitted successfully!\n";
    cout << "Your Request ID: " << id << endl;
}


// ============================================
// DISPLAY ALL REPAIR REQUESTS
// ============================================

void RequestManager::displayAllRequests() const
{
    if (requests.empty())
    {
        cout << "\nNo repair requests found.\n";
        return;
    }

    for (const auto& request : requests)
    {
        request.displayDetails();
    }
}


// ============================================
// VIEW CUSTOMER REQUESTS
// ============================================

void RequestManager::viewCustomerRequests(const string& phone) const
{
    bool found = false;

    for (const auto& request : requests)
    {
        if (request.getPhone() == phone)
        {
            request.displayDetails();
            found = true;
        }
    }

    if (!found)
    {
        cout << "\nNo requests found for this phone number.\n";
    }
}


// ============================================
// UPDATE REQUEST STATUS
// ============================================

void RequestManager::updateRequestStatus()
{
    string id, status;

    cout << "\nEnter Request ID: ";
    cin >> id;

    for (auto& request : requests)
    {
        if (request.getRequestId() == id)
        {
            cout << "\n1. Pending\n";
            cout << "2. Assigned\n";
            cout << "3. Completed\n";

            cout << "Select New Status: ";

            int choice;
            cin >> choice;

            if (choice == 1)
                status = "Pending";
            else if (choice == 2)
                status = "Assigned";
            else if (choice == 3)
                status = "Completed";
            else
            {
                cout << "Invalid status.\n";
                return;
            }

            request.setStatus(status);

            saveToFile();

            cout << "\nRequest status updated successfully!\n";
            return;
        }
    }

    cout << "\nRequest not found.\n";
}


// ============================================
// ASSIGN TECHNICIAN
// ============================================

void RequestManager::assignTechnician()
{
    string requestId;
    string technicianId;

    cout << "\nEnter Request ID: ";
    cin >> requestId;

    for (auto& request : requests)
    {
        if (request.getRequestId() == requestId)
        {
            cout << "Enter Technician ID: ";
            cin >> technicianId;

            request.setTechnicianId(technicianId);
            request.setStatus("Assigned");

            saveToFile();

            cout << "\nTechnician assigned successfully!\n";
            return;
        }
    }

    cout << "\nRequest not found.\n";
}


// ============================================
// SAVE REQUESTS TO FILE
// ============================================

void RequestManager::saveToFile() const
{
    ofstream file("data/requests.txt");

    if (!file)
    {
        cout << "\nUnable to save requests. Check data folder.\n";
        return;
    }

    for (const auto& request : requests)
    {
        file << request.toFileString() << endl;
    }

    file.close();
}


// ============================================
// LOAD REQUESTS FROM FILE
// ============================================

void RequestManager::loadFromFile()
{
    ifstream file("data/requests.txt");

    if (!file)
        return;

    string line;

    while (getline(file, line))
    {
        stringstream ss(line);
        string fields[9];

        for (int i = 0; i < 9; i++)
        {
            getline(ss, fields[i], '|');
        }

        if (fields[0].empty())
            continue;

        RepairRequest request(
            fields[0],
            fields[1],
            fields[2],
            fields[3],
            fields[4],
            fields[5],
            fields[6]
        );

        request.setStatus(fields[7]);
        request.setTechnicianId(fields[8]);

        requests.push_back(request);

        int number = 0;

        try
        {
            number = stoi(fields[0].substr(3));
        }
        catch (...)
        {
            number = 0;
        }

        if (number >= nextId)
        {
            nextId = number + 1;
        }
    }

    file.close();
}

void RequestManager::generateRequestBill()
{
    string id;

    cout << "\nEnter Request ID: ";
    cin >> id;

    for (const auto& request : requests)
    {
        if (request.getRequestId() == id)
        {
            Billing billing;

            billing.generateBill(
                request.getRequestId(),
                request.getCategory(),
                request.getProblem()
            );

            return;
        }
    }

    cout << "\nRequest not found.\n";
}

const vector<RepairRequest>& RequestManager::getAll() const
{
    return requests;
}

vector<RepairRequest> RequestManager::getByPhone(const string& phone) const
{
    vector<RepairRequest> matches;

    for (const auto& request : requests)
    {
        if (request.getPhone() == phone)
            matches.push_back(request);
    }

    return matches;
}

const RepairRequest* RequestManager::findById(const string& id) const
{
    for (const auto& request : requests)
    {
        if (request.getRequestId() == id)
            return &request;
    }

    return nullptr;
}

bool RequestManager::submitRequest(
    const string& name, const string& phone,
    const string& category, const string& problem,
    const string& address, const string& description,
    string& outId, string& error)
{
    if (name.empty() || phone.empty() || category.empty()
        || problem.empty() || address.empty())
    {
        error = "Please complete all required fields.";
        return false;
    }

    if (category != "Plumbing" && category != "Electrical" && category != "Furniture")
    {
        error = "Please choose Plumbing, Electrical or Furniture.";
        return false;
    }

    outId = "REQ" + to_string(nextId++);
    requests.emplace_back(
        outId, name, phone, category,
        problem, address, description
    );
    saveToFile();
    return true;
}

bool RequestManager::setStatus(
    const string& id, const string& status, string& error)
{
    if (status != "Pending" && status != "Assigned" && status != "Completed")
    {
        error = "Please choose Pending, Assigned or Completed.";
        return false;
    }

    for (auto& request : requests)
    {
        if (request.getRequestId() == id)
        {
            request.setStatus(status);
            saveToFile();
            return true;
        }
    }

    error = "That repair request could not be found.";
    return false;
}

bool RequestManager::assignTechnicianToRequest(
    const string& requestId, const string& technicianId, string& error)
{
    if (technicianId.empty())
    {
        error = "Choose a technician to assign.";
        return false;
    }

    for (auto& request : requests)
    {
        if (request.getRequestId() == requestId)
        {
            request.setTechnicianId(technicianId);
            request.setStatus("Assigned");
            saveToFile();
            return true;
        }
    }

    error = "That repair request could not be found.";
    return false;
}

void RequestManager::updateCustomerIdentity(
    const string& oldPhone, const string& newName, const string& newPhone)
{
    bool changed = false;

    for (auto& request : requests)
    {
        if (request.getPhone() == oldPhone)
        {
            request.setCustomerName(newName);
            request.setPhone(newPhone);
            changed = true;
        }
    }

    if (changed)
        saveToFile();
}