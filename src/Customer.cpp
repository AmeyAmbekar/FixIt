#include "Customer.h"

Customer::Customer()
{
}

Customer::Customer(
    string name, string phone, string email,
    string salt, string passwordHash)
{
    this->name = name;
    this->phone = phone;
    this->email = email;
    this->salt = salt;
    this->passwordHash = passwordHash;
}

string Customer::getName() const { return name; }
string Customer::getPhone() const { return phone; }
string Customer::getEmail() const { return email; }
string Customer::getSalt() const { return salt; }
string Customer::getPasswordHash() const { return passwordHash; }

void Customer::setName(string name) { this->name = name; }
void Customer::setPhone(string phone) { this->phone = phone; }
void Customer::setEmail(string email) { this->email = email; }

void Customer::setPassword(string salt, string passwordHash)
{
    this->salt = salt;
    this->passwordHash = passwordHash;
}
