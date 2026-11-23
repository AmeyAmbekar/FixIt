
#include "Billing.h"
#include <iostream>

using namespace std;

double Billing::calculateLabourCost(string category, string problem)
{
    if (category == "Plumbing")
        return 300;

    if (category == "Electrical")
        return 400;

    if (category == "Furniture")
        return 250;

    return 0;
}

double Billing::calculateMaterialCost(string category, string problem)
{
    if (problem == "Leaking Tap") return 150;
    if (problem == "Blocked Drain") return 200;
    if (problem == "Low Water Pressure") return 250;

    if (problem == "Light Not Working") return 100;
    if (problem == "Fan Not Working") return 350;
    if (problem == "Switch Not Working") return 120;

    if (problem == "Squeaky Door") return 100;
    if (problem == "Loose Chair") return 150;
    if (problem == "Stuck Drawer") return 120;

    return 0;
}

void Billing::generateBill(string requestId, string category, string problem)
{
    double labour = calculateLabourCost(category, problem);
    double materials = calculateMaterialCost(category, problem);
    double total = labour + materials;

    cout << "\n====================================\n";
    cout << "             FIXIT BILL             \n";
    cout << "====================================\n";

    cout << "Request ID: " << requestId << endl;
    cout << "Category: " << category << endl;
    cout << "Problem: " << problem << endl;

    cout << "Labour Charges: Rs. " << labour << endl;
    cout << "Material Charges: Rs. " << materials << endl;

    cout << "------------------------------------\n";
    cout << "TOTAL AMOUNT: Rs. " << total << endl;
    cout << "====================================\n";
}
