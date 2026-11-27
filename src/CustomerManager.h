#ifndef CUSTOMER_MANAGER_H
#define CUSTOMER_MANAGER_H

#include "Customer.h"
#include <vector>
#include <string>
using namespace std;

class CustomerManager
{
private:
    vector<Customer> customers;

    void loadFromFile();
    bool saveToFile() const;

public:
    CustomerManager();

    bool registerCustomer(
        const string& name, const string& phone,
        const string& email, const string& password,
        string& error
    );

    bool authenticate(
        const string& email, const string& password, Customer& out
    ) const;

    bool updateProfile(
        const string& currentEmail,
        const string& name, const string& phone,
        const string& email, const string& newPassword,
        string& error
    );

    int count() const;
};

#endif
