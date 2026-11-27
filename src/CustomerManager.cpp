#include "CustomerManager.h"
#include "PasswordHash.h"

#include <cctype>
#include <fstream>
#include <sstream>

namespace
{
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
        for (char& ch : value)
            ch = (char)tolower((unsigned char)ch);
        return value;
    }

    bool containsLineBreak(const string& value)
    {
        return value.find_first_of("|\r\n") != string::npos;
    }

    bool validPhone(const string& phone)
    {
        if (phone.size() != 10)
            return false;

        for (char ch : phone)
        {
            if (!isdigit((unsigned char)ch))
                return false;
        }

        return true;
    }

    bool validEmail(const string& email)
    {
        if (email.size() < 6 || email.size() > 80)
            return false;
        if (email.find(' ') != string::npos)
            return false;

        size_t at = email.find('@');
        if (at == string::npos || at == 0)
            return false;

        size_t dot = email.find('.', at + 1);
        return dot != string::npos && dot + 1 < email.size();
    }
}

CustomerManager::CustomerManager()
{
    loadFromFile();
}

int CustomerManager::count() const
{
    return (int)customers.size();
}

bool CustomerManager::saveToFile() const
{
    ofstream file("data/customers.txt");
    if (!file)
        return false;

    for (const auto& customer : customers)
    {
        file << customer.getName() << "|"
             << customer.getPhone() << "|"
             << customer.getEmail() << "|"
             << customer.getSalt() << "|"
             << customer.getPasswordHash() << "\n";
    }

    return true;
}

void CustomerManager::loadFromFile()
{
    ifstream file("data/customers.txt");
    if (!file)
        return;

    string line;
    while (getline(file, line))
    {
        if (!line.empty() && line.back() == '\r')
            line.pop_back();
        if (line.empty())
            continue;

        stringstream stream(line);
        string name, phone, email, salt, hash;

        if (!getline(stream, name, '|')) continue;
        if (!getline(stream, phone, '|')) continue;
        if (!getline(stream, email, '|')) continue;
        if (!getline(stream, salt, '|')) continue;
        if (!getline(stream, hash)) continue;

        if (name.empty() || email.empty() || hash.empty())
            continue;

        customers.emplace_back(name, phone, email, salt, hash);
    }
}

bool CustomerManager::registerCustomer(
    const string& rawName, const string& rawPhone,
    const string& rawEmail, const string& password,
    string& error)
{
    string name = trim(rawName);
    string phone = trim(rawPhone);
    string email = lowerCopy(trim(rawEmail));

    if (name.size() < 2)
    {
        error = "Please enter your full name.";
        return false;
    }

    if (!validPhone(phone))
    {
        error = "Please enter a 10-digit phone number.";
        return false;
    }

    if (!validEmail(email))
    {
        error = "Please enter a valid email address.";
        return false;
    }

    if (password.size() < 6 || password.size() > 64)
    {
        error = "Password must be between 6 and 64 characters.";
        return false;
    }

    if (containsLineBreak(name) || containsLineBreak(password))
    {
        error = "Please remove the | character and line breaks.";
        return false;
    }

    for (const auto& customer : customers)
    {
        if (customer.getEmail() == email)
        {
            error = "An account with this email already exists.";
            return false;
        }

        if (customer.getPhone() == phone)
        {
            error = "An account with this phone number already exists.";
            return false;
        }
    }

    string salt = PasswordHash::randomSalt();
    string hash = PasswordHash::makeHash(salt, password);
    customers.emplace_back(name, phone, email, salt, hash);

    if (!saveToFile())
    {
        customers.pop_back();
        error = "The account could not be saved. Please try again.";
        return false;
    }

    return true;
}

bool CustomerManager::authenticate(
    const string& rawEmail, const string& password, Customer& out) const
{
    string email = lowerCopy(trim(rawEmail));

    for (const auto& customer : customers)
    {
        if (customer.getEmail() == email &&
            PasswordHash::verify(customer.getSalt(), password, customer.getPasswordHash()))
        {
            out = customer;
            return true;
        }
    }

    return false;
}

bool CustomerManager::updateProfile(
    const string& currentEmail,
    const string& rawName, const string& rawPhone,
    const string& rawEmail, const string& newPassword,
    string& error)
{
    string name = trim(rawName);
    string phone = trim(rawPhone);
    string email = lowerCopy(trim(rawEmail));
    string existingEmail = lowerCopy(trim(currentEmail));

    if (name.size() < 2)
    {
        error = "Please enter your full name.";
        return false;
    }

    if (!validPhone(phone))
    {
        error = "Please enter a 10-digit phone number.";
        return false;
    }

    if (!validEmail(email))
    {
        error = "Please enter a valid email address.";
        return false;
    }

    if (containsLineBreak(name) || containsLineBreak(newPassword))
    {
        error = "Please remove the | character and line breaks.";
        return false;
    }

    if (!newPassword.empty() && (newPassword.size() < 6 || newPassword.size() > 64))
    {
        error = "Password must be between 6 and 64 characters.";
        return false;
    }

    for (const auto& customer : customers)
    {
        if (customer.getEmail() == existingEmail)
            continue;

        if (customer.getEmail() == email)
        {
            error = "That email is already in use.";
            return false;
        }

        if (customer.getPhone() == phone)
        {
            error = "That phone number is already in use.";
            return false;
        }
    }

    for (auto& customer : customers)
    {
        if (customer.getEmail() != existingEmail)
            continue;

        Customer previous = customer;
        customer.setName(name);
        customer.setPhone(phone);
        customer.setEmail(email);

        if (!newPassword.empty())
        {
            string salt = PasswordHash::randomSalt();
            customer.setPassword(salt, PasswordHash::makeHash(salt, newPassword));
        }

        if (!saveToFile())
        {
            customer = previous;
            error = "The profile could not be saved. Please try again.";
            return false;
        }

        return true;
    }

    error = "Account not found.";
    return false;
}
