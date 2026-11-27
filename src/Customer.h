#ifndef CUSTOMER_H
#define CUSTOMER_H

#include <string>
using namespace std;

class Customer
{
private:
    string name;
    string phone;
    string email;
    string salt;
    string passwordHash;

public:
    Customer();
    Customer(
        string name, string phone, string email,
        string salt, string passwordHash
    );

    string getName() const;
    string getPhone() const;
    string getEmail() const;
    string getSalt() const;
    string getPasswordHash() const;

    void setName(string name);
    void setPhone(string phone);
    void setEmail(string email);
    void setPassword(string salt, string passwordHash);
};

#endif
